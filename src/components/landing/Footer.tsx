import { Brand } from "./Brand";
import { SectionLinks } from "./SectionLinks";
import styles from "./Landing.module.css";

export function Footer() {
  return (
    <footer className={`${styles.site} border-t border-border`}>
      <div className={`${styles.wrap} flex flex-col items-center justify-between gap-6 py-9 text-sm lg:flex-row`}>
        <Brand />
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-ink-soft">
          <SectionLinks />
          <a href="mailto:rafioulhasan2@gmail.com" className={styles.link}>Contact</a>
        </nav>
        <p className="text-xs text-ink-soft">
          © {new Date().getFullYear()} Fluentia by{" "}
          <a href="https://github.com/rafioul-hasan-58" className={styles.link}>Rafioul Hasan</a>
        </p>
      </div>
    </footer>
  );
}
