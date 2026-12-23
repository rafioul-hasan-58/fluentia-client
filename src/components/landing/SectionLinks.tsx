import styles from "./Landing.module.css";

const sections = [
  { id: "demo", label: "Try a question" },
  { id: "how-it-works", label: "How it works" },
  { id: "features", label: "Practice" },
  { id: "faq", label: "FAQ" },
];

export function SectionLinks({ className = styles.link }: { className?: string }) {
  // Native fragment navigation also scrolls to the target when returning from /level-test.
  return sections.map(({ id, label }) => (
    <a key={id} href={`/#${id}`} className={className}>{label}</a>
  ));
}
