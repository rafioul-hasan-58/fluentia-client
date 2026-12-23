"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, NotebookPen, SpellCheck } from "lucide-react";
import styles from "./Landing.module.css";

const areas = [
  {
    name: "Grammar",
    icon: SpellCheck,
    text: "ব্যাকরণের নিয়ম দেখুন আর উদাহরণগুলো শুনে নিজে বলার চেষ্টা করুন।",
    image: "grammar",
    width: 1312,
    height: 720,
    alt: "A Past Simple lesson explaining why we say I saw him yesterday.",
    href: "/dashboard/user/chat",
  },
  {
    name: "Vocabulary",
    icon: BookOpen,
    text: "বাংলা অর্থ আর উচ্চারণসহ নতুন শব্দ সংরক্ষণ করুন। ফ্ল্যাশকার্ডে আবার ঝালিয়ে নিন।",
    image: "vocabulary",
    width: 1312,
    height: 824,
    alt: "The word curious with pronunciation, Bangla meaning and English definition.",
    href: "/dashboard/user/vocabulary",
  },
  {
    name: "Writing",
    icon: NotebookPen,
    text: "ইমেইল থেকে IELTS প্রবন্ধ পর্যন্ত, বিষয় বেছে নিয়ে নিজের ভাষায় ইংরেজিতে লিখুন।",
    image: "writing",
    width: 1216,
    height: 680,
    alt: "Writing prompts for IELTS Task 2, professional email, opinion essays and journaling.",
    href: "/dashboard/user/practice/writing",
  },
];

export function Features() {
  const [selected, setSelected] = useState(0);
  const area = areas[selected];

  return (
    <section id="features" aria-labelledby="practice-title" className={`${styles.wrap} grid items-center gap-8 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:py-24`}>
      <div>
        <h2 id="practice-title" lang="bn" className={styles.title}>কী অনুশীলন করতে চান?</h2>
        <div role="group" aria-label="Practice previews" className="mt-7 flex border-b border-border lg:block lg:border-0">
          {areas.map(({ name, icon: Icon }, index) => (
            <button
              type="button"
              key={name}
              aria-pressed={selected === index}
              aria-controls="preview"
              onClick={() => setSelected(index)}
              className={`flex flex-1 items-center justify-center gap-3 border-b-2 py-4 text-sm font-semibold transition-colors sm:text-lg lg:w-full lg:justify-start lg:border-b lg:border-border lg:py-5 ${selected === index ? `${styles.accent} border-current` : `${styles.link} border-transparent text-ink-soft`}`}
            >
              <Icon size={21} className="hidden sm:block" aria-hidden />
              {name}
              {selected === index && <ChevronRight size={20} className="ml-auto hidden lg:block" aria-hidden />}
            </button>
          ))}
        </div>
      </div>
      <figure id="preview" aria-live="polite" className="mx-auto w-full max-w-[40rem]">
        {["light", "dark"].map((theme) => {
          const dark = theme === "dark";
          const src = `/landing/${area.image}${dark ? "-dark" : ""}.webp`;
          return (
            <a
              key={theme}
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enlarge ${area.name} preview in a new tab`}
              className={`aspect-[1.6] cursor-zoom-in items-center ${dark ? "hidden dark:flex" : "flex dark:hidden"}`}
            >
              <Image
                src={src}
                alt={area.alt}
                width={area.width}
                height={area.height}
                className="w-full rounded-2xl"
              />
            </a>
          );
        })}
        <figcaption className="mt-4 text-center">
          <p lang="bn" className="font-bangla text-lg leading-relaxed text-ink-soft">{area.text}</p>
          <Link href={area.href} prefetch={false} className={`${styles.accent} mt-3 inline-flex items-center gap-2 text-sm font-semibold hover:underline`}>
            Open {area.name} <ArrowRight size={16} aria-hidden />
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}
