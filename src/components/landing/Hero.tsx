import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PracticeDemo } from "./PracticeDemo";
import { StudyBird } from "@/components/ui/StudyBird";
import styles from "./Landing.module.css";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className={`${styles.wrap} grid items-start gap-20 pb-16 pt-10 sm:gap-32 sm:pb-20 sm:pt-16 lg:grid-cols-[1.06fr_1fr] lg:gap-12 lg:pb-24 lg:pt-28 xl:gap-20 xl:pb-28 xl:pt-32`}
    >
      <div lang="bn" className="text-center font-bangla lg:mt-5 lg:text-left xl:mt-8">
        <h1 id="hero-title" className={styles.heroTitle}>
          ইংরেজিতে ভুল কোথায়?{" "}
          <span className={`${styles.accent} block`}>
            <span className="relative inline-block">
              বাংলায়
              <svg aria-hidden="true" viewBox="0 0 190 17" className="absolute -bottom-[0.1em] left-0 w-full overflow-visible" fill="#ffbf42">
                <path d="M1 13C44 0 123-4 187 7q6 2-1 4C126 5 61 8 4 17q-7-1-3-4Z" />
              </svg>
            </span>{" "}বুঝে নিন।
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-[29rem] text-balance text-lg leading-relaxed text-ink-soft sm:mt-8 sm:text-[21px] sm:leading-[1.65] lg:mx-0">
          নিজের লেভেল জানুন। যে ভুলগুলো বারবার হয়, সেগুলো নিয়েই অনুশীলন করুন নিজের গতিতে।
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:mt-9 lg:justify-start">
          <Link href="/level-test" className={`${styles.primary} text-lg`}>
            নিজের লেভেল যাচাই করুন <ArrowRight size={20} aria-hidden />
          </Link>
          <a href="#how-it-works" className={`${styles.link} inline-flex items-center gap-2 py-2 text-base font-semibold sm:text-lg`}>
            কীভাবে কাজ করে <ArrowDown size={17} aria-hidden />
          </a>
        </div>
      </div>
      <div id="demo" className={`${styles.worksheet} mx-auto lg:mr-3 lg:mt-7`}>
        <StudyBird className="pointer-events-none absolute bottom-[calc(100%-6px)] right-1 z-10 w-[6.5rem] sm:right-6 sm:w-[9rem]" />
        <PracticeDemo />
      </div>
    </section>
  );
}
