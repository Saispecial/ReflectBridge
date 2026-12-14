import {createClient} from "npm:@supabase/supabase-js@2";
Deno.serve(async(req)=>{
 if(req.method!=="POST") return new Response(null,{status:405});
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(req.headers.get("x-rb-server")||""));
 const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("");
 if(hash!=="REPLACE_WITH_SERVER_KEY_SHA256")return new Response(null,{status:403});
 const {email,password}=await req.json();
 const admin=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
 const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true});
 return error?Response.json({error:"Unable to create account"}, {status:400}):Response.json({id:data.user.id});
});
