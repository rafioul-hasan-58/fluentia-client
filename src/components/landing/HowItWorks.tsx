import styles from "./Landing.module.css";

const steps = [
  {
    title: "নিজের লেভেল জানুন",
    body: "ইংরেজি পড়ে বোঝা, শব্দের ব্যবহার আর ব্যাকরণে আপনার দখল কেমন, ছোট্ট একটি পরীক্ষায় জেনে নিন।",
    picture: (
      <g transform="rotate(-9 60 54)">
        <rect x="25" y="12" width="64" height="84" rx="8" fill="#9879f9" />
        <rect x="32" y="19" width="50" height="70" rx="3" fill="#fffdf7" />
        <path d="M44 24V14q0-3 4-3h3a6 6 0 0 1 12 0h4q3 0 3 3v10Z" fill="#ffc758" />
        <path d="m39 40 3 3 6-7m-9 20 3 3 6-7m-9 20 3 3 6-7" stroke="#239678" />
        <path d="M54 40h18M54 56h18M54 72h10" stroke="#867da6" />
        <g transform="rotate(38 88 66)">
          <path d="M81 39q0-6 6-6t6 6v50l-6 13-6-13Z" fill="#ffc758" />
          <path d="M81 45h12m-12 44 6 13 6-13Z" fill="#fff9e9" />
          <path d="M87 51v31" stroke="#e78b32" />
        </g>
      </g>
    ),
  },
  {
    title: "ভুলের কারণ বুঝুন",
    body: "কেন “I have seen him yesterday” ভুল? এমন পরিচিত উদাহরণ দিয়ে নিয়মগুলো বুঝে নিন।",
    picture: (
      <>
        <g transform="rotate(8 49 55)">
          <rect x="21" y="15" width="65" height="78" rx="5" fill="#fffdf9" />
          <path d="M31 29h43M31 40h29M31 52h39M31 64h35M31 76h42" stroke="#ada3c9" />
        </g>
        <g transform="rotate(-38 64 51)">
          <rect x="57" y="76" width="14" height="38" rx="6" fill="#ffc758" />
          <circle cx="64" cy="51" r="31" fill="#9979fa" />
          <circle cx="64" cy="51" r="24" fill="#e2faf5" />
          <path d="m54 45 1 10 20-2" stroke="#25806f" strokeWidth="5" />
          <path d="M47 44q5-10 16-10" stroke="white" strokeWidth="4" />
        </g>
        <path d="m92 18 4-9m3 15 9-5" stroke="#f2ac2e" strokeWidth="4" />
      </>
    ),
  },
  {
    title: "নিজে প্রয়োগ করুন",
    body: "নতুন শব্দ দিয়ে বাক্য বানান। তারপর ছোট ইমেইল বা প্রবন্ধে সেই শব্দগুলো ব্যবহার করে দেখুন।",
    picture: (
      <>
        <path d="M60 35q-25-13-52-7v60q25-5 52 5 27-10 52-5V28q-27-6-52 7Z" fill="#8966e8" />
        <path d="M60 31Q41 17 15 20v59q24-2 45 10 21-12 45-10V20Q79 17 60 31Z" fill="#fffcf4" />
        <path d="M60 31v57M25 36q15 0 25 6M25 49q15 0 25 6M25 62q15 0 19 4m28-23 9-4M72 55q10-6 23-6M72 67q8-4 17-5" stroke="#a799c6" />
        <path d="M84 22q7-2 14-2v22l-7-5-7 7Z" fill="#ffc758" />
        <path d="M57 15 54 6m13 10 7-10" stroke="#f2ac2e" strokeWidth="4" />
      </>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" lang="bn" className="border-y border-border bg-surface py-14 font-bangla sm:py-20">
      <div className={`${styles.wrap} text-center`}>
        <h2 className={styles.title}>যেভাবে শিখবেন</h2>
        <ol className="mt-10 grid gap-9 md:grid-cols-3 sm:mt-12">
          {steps.map(({ title, body, picture }, index) => (
            <li key={title} className="relative">
              <svg aria-hidden="true" viewBox="0 0 120 110" className="mx-auto w-24 sm:w-28" fill="none" stroke="#34294e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                {picture}
              </svg>
              {index < steps.length - 1 && (
                <svg aria-hidden="true" viewBox="0 0 204 42" className={`absolute left-[73%] top-8 hidden w-[64%] md:block ${index === 1 ? "-scale-y-100" : ""}`} fill="none" stroke="#ac9bdd" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 33Q95-20 197 33" strokeDasharray="5 8" />
                  <path d="m186 35 13-1-6-12" />
                </svg>
              )}
              <h3 className="mb-2 mt-5 text-2xl font-semibold">{title}</h3>
              <p className="mx-auto max-w-[19rem] text-lg leading-relaxed text-ink-soft">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
