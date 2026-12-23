import { Plus } from "lucide-react";
import styles from "./Landing.module.css";

const questions = [
  {
    question: "বিনামূল্যে অনুশীলন করা যাবে?",
    answer: "এই পাতার তিনটি প্রশ্নের উত্তর দিতে, ইঙ্গিত নিতে বা বাংলা ব্যাখ্যা দেখতে কোনো খরচ নেই। অ্যাকাউন্টও লাগবে না।",
  },
  {
    question: "লেভেল টেস্ট দিতে কত সময় লাগবে?",
    answer: "General English টেস্টে ২০টি প্রশ্নের জন্য প্রায় ১৫–২০ মিনিট রাখুন। লগইন ছাড়াই শুরু করতে পারবেন। ফলাফল দেখতে লগইন করতে হবে।",
  },
  {
    question: "কোন কোন জায়গায় বাংলা ব্যবহার করা হয়েছে?",
    answer: "এই পাতার অনুশীলনে প্রতিটি উত্তরের ব্যাখ্যা বাংলায় পাবেন। Vocabulary অংশে শব্দের বাংলা অর্থ ও উচ্চারণও দেখতে পারবেন।",
  },
  {
    question: "IELTS-এর প্রস্তুতি নিতে পারব?",
    answer: "হ্যাঁ। Writing অংশে IELTS Writing Task 2 বেছে নিয়ে একটি বিষয়ে ২৫০ শব্দের প্রবন্ধ লেখা অনুশীলন করতে পারবেন।",
  },
];

export function Faq() {
  return (
    <section id="faq" lang="bn" className="border-t border-border bg-surface font-bangla">
      <div className={`${styles.wrap} grid gap-7 py-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:py-20`}>
        <h2 className={styles.title}>সাধারণ কিছু প্রশ্ন</h2>
        <div>
          {questions.map(({ question, answer }) => (
            <details key={question} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-semibold sm:text-xl [&::-webkit-details-marker]:hidden">
                {question}
                <Plus size={21} aria-hidden className={`${styles.accent} shrink-0 group-open:rotate-45`} />
              </summary>
              <p className="pb-6 pr-7 text-lg leading-relaxed text-ink-soft">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
