import styles from "./StudyBird.module.css";

function Wing() {
  return (
    <g className={styles.wing}>
      <path fill="#956dff" d="M0 0Q3-15 27-20 50-25 72-45 75-31 58-18 61-15 69-17 65-5 47-2L55 2Q34 16 0 7Z" />
      <path fill="#c0a9ff" stroke="none" d="M10-5Q15-14 30-17q19-4 38-21Q52-16 34-12Z" />
      <path d="M58-18q-8 7-20 9M47-2 35 0" stroke="#6239cb" />
    </g>
  );
}

export function StudyBird({ flying = false, className }: { flying?: boolean; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      viewBox={flying ? "-25 -25 245 178" : "0 0 178 124"}
      className={className}
      fill="none"
      stroke="#282047"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {flying && (
        <>
          <ellipse className={styles.shadow} cx="85" cy="144" rx="49" ry="5" stroke="none" fill="#9270ef" opacity=".2" />
          <g className={styles.streaks} stroke="#a38aec" strokeWidth="4">
            <path d="M174 66h28" />
            <path d="M184 81h26" />
            <path d="M164 99h18" />
          </g>
        </>
      )}
      <g className={flying ? styles.flight : undefined}>
        <path className={flying ? styles.tail : undefined} fill="#6241cd" d="M99 77q38 9 66-10-7 17-27 24 17 5 30 2-21 21-66 5Z" />
        {flying ? (
          <g transform="translate(43 66) scale(-.73 .85)">
            <Wing />
          </g>
        ) : (
          <path stroke="#ed9025" strokeWidth="4" d="m67 104-2 14m2-1-8 3m8-3 4 3m22-14 1 12m0-1-6 3m6-3 6 3" />
        )}
        {/* Plumage */}
        <path fill="#8962f7" d="M35 65C29 40 44 21 73 20Q67 14 68 4q14 3 19 15 6-11 19-11l-9 14c22 6 29 20 30 46 0 11 5 19 12 24-12 16-33 21-56 21-38 0-58-18-48-48Z" />
        <path fill="#6239cb" stroke="none" d="M114 35c19 20 4 41 23 57q-15 19-53 19Z" />
        <path fill="#fffaf0" stroke="none" d="M38 67C29 43 56 28 70 46c12-18 36-13 40 4 4 15-8 18-3 31q4 14 17 19c-29 20-107 16-86-33Z" />
        {/* Round spectacles */}
        <path d="m101 56 17-5m-53 4q4-4 9 0" />
        <circle cx="48" cy="54" r="17" fill="#fff" />
        <circle cx="91" cy="54" r="17" fill="#fff" />
        <g fill="#292046" stroke="none">
          <g className={flying ? styles.eyes : undefined}>
            <ellipse cx="45" cy="57" rx="4.1" ry="6" />
            <ellipse cx="87" cy="57" rx="4.1" ry="6" />
            <circle cx="46" cy="54" r="1.5" fill="white" />
            <circle cx="88" cy="54" r="1.5" fill="white" />
          </g>
          <ellipse cx="47" cy="76" rx="6.5" ry="3" fill="#ffb5ad" />
          <ellipse cx="93" cy="76" rx="6.5" ry="3" fill="#ffb5ad" />
        </g>
        <path fill="#ffba3e" d="M59 70q8-12 18-2l-9 8Z" strokeWidth="2" />
        {/* Pencil tucked under a wing */}
        <g transform="rotate(-37 53 92)">
          <path fill="#ffc448" d="M17 85h72v14H17l-16-7Z" />
          <path stroke="#e4932f" d="M22 94h47" />
          <path fill="#ff9fa3" d="M81 85h9q5 0 5 5v4q0 5-5 5h-9Z" />
          <path fill="#fff2d3" d="m1 92 16-7 2 7-2 7Z" />
          <path fill="#282047" d="m2 92 5-2v4Z" />
          <path fill="#ece9ff" d="M74 85h7v14h-7Z" />
        </g>
        <path fill="#956dff" d="M106 72c-7 12-16 15-32 16q-4 10 7 13 17 6 29-8" />
        <path stroke="#643bcb" d="M100 93q-9 5-17 3" />
        {flying ? (
          <g transform="translate(111 71)">
            <Wing />
          </g>
        ) : (
          <path stroke="#f4ad2d" strokeWidth="4" d="m16 37 7 4M29 20l4 8M12 55l7-1" />
        )}
      </g>
    </svg>
  );
}
