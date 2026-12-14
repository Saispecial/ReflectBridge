import { useId } from "react";
export function Bridge() {
  return (
    <svg
      width="38"
      height="36"
      viewBox="0 0 40 36"
      fill="none"
      stroke="#e36739"
      strokeWidth="3.6"
      strokeLinecap="round"
    >
      <path d="M3 25C5 1 35 1 37 25M10 25C11 10 29 10 30 25M3 30q6-3 13 0t13 0l8-2" />
    </svg>
  );
}
export function Pip({
  phase = "still",
  expression = "warm",
}: {
  phase?: string;
  expression?: string;
}) {
  const gradient = useId();
  const talking = phase === "speaking";
  const joyful = expression === "delighted";
  const soft = expression === "gentle";
  return (
    <svg
      className="pip-doodle"
      data-phase={phase}
      data-expression={expression}
      viewBox="0 0 146 120"
      width="126"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradient} cx=".42" cy=".31" r=".69">
          <stop stopColor="#fff" />
          <stop offset=".72" stopColor="#fffdf9" />
          <stop offset="1" stopColor="#d4c3ee" />
        </radialGradient>
      </defs>
      <ellipse cx="73" cy="108" rx="39" ry="6" fill="#d6c8ee" />
      <g className="twinkles" fill="#9373cc">
        <path d="M18 38q0 10 9 10-9 1-9 11-1-10-9-11 9-1 9-10M123 18q0 9 8 9-8 1-8 10-1-9-8-10 8-1 8-9" />
        <circle cx="33" cy="24" r="2.5" />
        <circle cx="132" cy="65" r="3" />
      </g>
      <g className="pip-body">
        <g stroke="#644d89" strokeWidth="2.2" strokeLinejoin="round">
          <path
            className="sprout"
            fill="#abcf8c"
            d="M73 36Q55 36 53 16q18-2 20 14 1-21 22-21-1 20-22 23z"
          />
          <path
            fill={`url(#${gradient})`}
            d="M33 65C37 22 108 18 113 66q21-16 15-1-3 13-16 17-6 19-26 19-4 15-16 2l-11-1q-11 11-15-6-22-13-11-31"
          />
          <path className="paw" fill="#fff" d="M43 75Q24 62 22 72q-1 9 16 15" />
        </g>
        <g className="pip-face">
          <g className="pip-eyes" fill="#433355">
            {joyful ? (
              <path
                d="M53 66q5-9 10 0m20 0q5-9 10 0"
                fill="none"
                stroke="#433355"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ) : (
              <>
                <ellipse cx="58" cy="65" rx="3.5" ry={soft ? 4 : 5.2} />
                <ellipse cx="88" cy="65" rx="3.5" ry={soft ? 4 : 5.2} />
              </>
            )}
          </g>
          {soft && (
            <path
              d="M53 56l8-3m24 0 8 3"
              stroke="#644d89"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
          {expression === "curious" && (
            <path
              d="M82 54q5-5 11-1"
              stroke="#644d89"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          {talking ? (
            <g className="pip-mouth">
              <ellipse
                cx="73"
                cy="73"
                rx={joyful ? 8 : 5}
                ry="6"
                fill="#433355"
              />
              <ellipse cx="73" cy="76" rx="3.5" ry="2" fill="#fa968e" />
            </g>
          ) : (
            <path
              d={soft ? "M69 72q4 2 8 0" : "M68 70q5 7 10 0"}
              stroke="#433355"
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
          <g fill="#ffb8ac">
            <ellipse cx="48" cy="73" rx="7" ry="3.6" />
            <ellipse cx="98" cy="73" rx="7" ry="3.6" />
          </g>
        </g>
      </g>
    </svg>
  );
}
export function Art({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 180 108" aria-hidden="true">
      <g
        transform="translate(0 4)"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {i === 0 ? (
          <>
            <ellipse cx="93" cy="91" rx="53" ry="5" fill="#b1cfc2" />
            <g transform="rotate(-12 80 56)">
              <rect
                x="53"
                y="20"
                width="53"
                height="69"
                rx="6"
                fill="#6ca598"
                stroke="#306255"
                strokeWidth="2"
              />
              <rect
                x="48"
                y="16"
                width="53"
                height="69"
                rx="6"
                fill="#fffdf1"
                stroke="#306255"
                strokeWidth="2"
              />
              <path
                d="M58 30h23m-23 9h33m-33 9h28M58 57h16M58 66h18"
                stroke="#8bb1a6"
                strokeWidth="4"
              />
            </g>
            <g stroke="#24584f" strokeWidth="2">
              <path d="M115 66l23 20q3 7-6 8l-22-22" fill="#f4a455" />
              <circle cx="99" cy="51" r="27" fill="#46897e" />
              <circle cx="99" cy="51" r="21" fill="#c4eee5" />
              <path d="M88 51l7 7 14-16" strokeWidth="4" fill="none" />
            </g>
            <path
              d="M132 20v14m-7-7h14M32 61v9m-5-4h10"
              stroke="#508e76"
              strokeWidth="2.6"
            />
          </>
        ) : i === 1 ? (
          <>
            <ellipse cx="90" cy="90" rx="48" ry="5" fill="#d0c6ec" />
            <g stroke="#59477b" strokeWidth="2">
              <path
                d="M70 72l-15 13V69Q33 62 38 40q4-23 35-23 34 0 38 25t-41 30"
                fill="#aa90e3"
              />
              <path
                fill="#fff8ee"
                d="M111 82l17 11-1-14q21-9 15-28t-36-17q-33 1-34 23t39 25"
              />
            </g>
            <path
              d="M92 56q6-13 15-3 10-11 16 1 3 7-16 18-17-10-15-16"
              fill="#f69278"
            />
            <path
              d="M129 10v14m-7-7h14M32 63v10m-5-5h10"
              stroke="#9378bc"
              strokeWidth="2.5"
            />
            <circle cx="55" cy="44" r="3" fill="white" />
            <circle cx="66" cy="44" r="3" fill="white" />
          </>
        ) : (
          <>
            <ellipse cx="90" cy="91" rx="55" ry="5" fill="#ebc694" />
            <path
              d="M74 69l-9 22m34-22 10 22"
              stroke="#865139"
              strokeWidth="6"
            />
            <g stroke="#883e2b" strokeWidth="2">
              <circle cx="86" cy="50" r="38" fill="#bb5234" />
              <circle cx="81" cy="50" r="38" fill="#ff9b68" />
              <circle cx="81" cy="50" r="29" fill="#fff8e3" />
              <circle cx="81" cy="50" r="20" fill="#ff9265" />
              <circle cx="81" cy="50" r="10" fill="#fff8e3" />
            </g>
            <path d="M82 49l52-31" stroke="#343c3a" strokeWidth="4" />
            <path
              d="M119 28l3-14 20-10-4 12 11 4-20 11z"
              fill="#539483"
              stroke="#344d43"
              strokeWidth="2"
            />
            <path
              d="M136 58v14m-7-7h14M36 21v10m-5-5h10"
              stroke="#d88935"
              strokeWidth="2.6"
            />
          </>
        )}
      </g>
    </svg>
  );
}
