import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./Landing.module.css";

export function CallToAction() {
  return (
    <section id="cta" lang="bn" className="bg-[var(--tint)] font-bangla">
      <div className={`${styles.wrap} flex flex-col items-center justify-between gap-7 py-14 text-center lg:flex-row lg:py-16 lg:text-left`}>
        <div>
          <h2 className={styles.title}>আপনার ইংরেজির লেভেল কত?</h2>
          <p className="mt-3 text-lg text-ink-soft">কোন বিষয়গুলোতে আরও অনুশীলন দরকার, জেনে নিন আজই।</p>
        </div>
        <Link href="/level-test" className={`${styles.primary} text-lg`}>
          লেভেল টেস্ট দিন <ArrowRight size={20} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
