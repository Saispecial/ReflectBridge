import { DatabaseSync } from "node:sqlite";
import { createClient } from "@supabase/supabase-js";
import { randomUUID, scryptSync, randomInt } from "node:crypto";
import { cookies } from "next/headers";
const env = process.env;
const apiKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
const cloud = env.SUPABASE_URL
  ? createClient(env.SUPABASE_URL, apiKey!, {
      global: {
        headers: env.RB_SERVER_KEY ? { "x-rb-server": env.RB_SERVER_KEY } : {},
      },
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
export const browserDemo = !!env.VERCEL && !cloud;
const db =
  cloud || browserDemo ? null : new DatabaseSync(env.DB_PATH || "reflect.db");
db?.exec(
  "CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,room TEXT,payload TEXT); CREATE UNIQUE INDEX IF NOT EXISTS unique_action ON events(room,json_extract(payload,'$.once'));CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, room TEXT, expires INTEGER)",
);
export async function read(room: string): Promise<any[]> {
  if (db)
    return db
      .prepare("SELECT payload FROM events WHERE room=? ORDER BY id")
      .all(room)
      .map((r) => JSON.parse(String(r.payload)));
  const rows: any[] = [];
  for (let i = 0; ; i += 500) {
    const { data, error } = await cloud!
      .from("rb_events")
      .select("payload")
      .eq("room", room)
      .order("id")
      .range(i, i + 499);
    if (error) throw Error("Database unavailable");
    rows.push(...data.map((e) => e.payload));
    if (data.length < 500) return rows;
  }
}
export async function add(room: string, obj: any) {
  const payload = { ...obj, id: randomUUID(), time: Date.now() };
  if (db)
    db.prepare("INSERT INTO events(room,payload) VALUES(?,?)").run(
      room,
      JSON.stringify(payload),
    );
  else if ((await cloud!.from("rb_events").insert({ room, payload })).error)
    throw Error("Could not save. Refresh and retry.");
}
async function reserveInvite(room: string) {
  for (let i = 0; i < 12; i++) {
    const code = String(randomInt(100000, 1000000));
    const key = "invite-" + code;
    try {
      await add(key, { once: "reservation", coach: room });
      return code;
    } catch (error) {
      if (!(await read(key)).length) throw error;
    }
  }
  throw Error("Could not generate an invite code. Try again.");
}
export async function session(body: any) {
  const jar = await cookies();
  let token = jar.get("rb")?.value || "";
  const save = (s: string, age = 604800) =>
    jar.set("rb", s, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.SECURE_COOKIE === "true",
      maxAge: age,
      path: "/",
    });
  if (body.op === "logout") {
    db?.prepare("DELETE FROM sessions WHERE token=?").run(token);
    if (cloud && token.includes(".")) {
      await fetch(env.SUPABASE_URL + "/auth/v1/logout?scope=local", {
        method: "POST",
        headers: { apikey: apiKey!, Authorization: "Bearer " + token },
      });
    }
    save("", 0);
    return null;
  }
  if (["login", "signup", "demo"].includes(body.op)) {
    let room = "";
    let confirmEmail = false;
    if (body.op === "demo") {
      room = "demo-" + randomUUID();
    } else {
      const email = String(body.email).trim().toLowerCase(),
        password = String(body.password);
      if (
        typeof body.password !== "string" ||
        !/^.+@.+\..+$/.test(email) ||
        password.length < 8 ||
        password.length > 256
      )
        throw Error("Enter an email and at least 8 password characters.");
      const signup = body.op === "signup";
      const role = body.role === "Coach" ? "Coach" : "Learner";
      const name = String(body.name || "")
        .trim()
        .slice(0, 32);
      if (
        signup &&
        (!name ||
          (role === "Learner" &&
            !(await read("invite-" + String(body.code).trim()))[0]))
      )
        throw Error("Check your name and coach invite code.");
      if (cloud) {
        const auth = createClient(env.SUPABASE_URL!, apiKey!, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        if (signup && env.RB_SERVER_KEY) {
          const created = await fetch(
            env.SUPABASE_URL + "/functions/v1/reflectbridge-signup",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-rb-server": env.RB_SERVER_KEY,
              },
              body: JSON.stringify({ email, password }),
            },
          );
          if (!created.ok)
            throw Error(
              "Unable to create account. Check the email and password.",
            );
        }
        const { data, error } =
          signup && !env.RB_SERVER_KEY
            ? await auth.auth.signUp({ email, password })
            : await auth.auth.signInWithPassword({ email, password });
        if (error || !data.user)
          throw Error("Unable to sign in. Check account and credentials.");
        confirmEmail = !data.session;
        if (confirmEmail && (!signup || !data.user.identities?.length))
          throw Error("Check your credentials.");
        room = data.user.id;
        token = data.session?.access_token || "";
      } else {
        const key = "user-" + email;
        const account = (await read(key))[0];
        if (signup) {
          if (account) throw Error("Account already exists.");
          room = randomUUID();
          const salt = randomUUID();
          await add(key, {
            once: "account",
            room,
            salt,
            hash: scryptSync(password, salt, 64).toString("hex"),
          });
        } else {
          if (
            !account ||
            account.hash !==
              scryptSync(password, account.salt, 64).toString("hex")
          )
            throw Error("Check your email and password.");
          room = account.room;
        }
      }
      if (signup) {
        const code = role === "Coach" ? await reserveInvite(room) : undefined;
        const coach = code
          ? null
          : (await read("invite-" + String(body.code).trim()))[0].coach;
        await add(room, { once: "profile", role, name, coach, code });
        if (!code) await add("team-" + coach, { name, room });
      }
    }
    if (confirmEmail)
      throw Error("Confirm your email, then return here to sign in.");
    if (cloud && body.op !== "demo") save(token, 3500);
    else {
      token = randomUUID();
      if (db)
        db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
          token,
          room,
          Date.now() + 604800000,
        );
      else
        await add("session-" + token, {
          room,
          expires: Date.now() + 604800000,
        });
      save(token);
    }
    return room;
  }
  if (!token) return null;
  if (db)
    return (
      (db
        .prepare("SELECT room FROM sessions WHERE token=? AND expires>?")
        .get(token, Date.now())?.room as string) || null
    );
  if (!token.includes(".")) {
    const entry = (await read("session-" + token))[0];
    return entry?.expires > Date.now() ? entry.room : null;
  }
  return (await cloud!.auth.getUser(token)).data.user?.id || null;
}
