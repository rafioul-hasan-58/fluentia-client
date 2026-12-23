/** Study companion perched on the exercise sheet. */
export function StudyBird() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 178 124"
      className="pointer-events-none absolute bottom-[calc(100%-6px)] right-1 z-10 w-[6.5rem] sm:right-6 sm:w-[9rem]"
      fill="none"
      stroke="#282047"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Forked tail and feet */}
      <path fill="#6241cd" d="M99 77q38 9 66-10-7 17-27 24 17 5 30 2-21 21-66 5Z" />
      <path stroke="#ed9025" strokeWidth="4" d="m67 104-2 14m2-1-8 3m8-3 4 3m22-14 1 12m0-1-6 3m6-3 6 3" />
      {/* Plumage */}
      <path fill="#8962f7" d="M35 65C29 40 44 21 73 20Q67 14 68 4q14 3 19 15 6-11 19-11l-9 14c22 6 29 20 30 46 0 11 5 19 12 24-12 16-33 21-56 21-38 0-58-18-48-48Z" />
      <path fill="#6239cb" stroke="none" d="M114 35c19 20 4 41 23 57q-15 19-53 19Z" />
      <path fill="#fffaf0" stroke="none" d="M38 67C29 43 56 28 70 46c12-18 36-13 40 4 4 15-8 18-3 31q4 14 17 19c-29 20-107 16-86-33Z" />
      {/* Round spectacles */}
      <path d="m101 56 17-5m-53 4q4-4 9 0" />
      <circle cx="48" cy="54" r="17" fill="#fff" />
      <circle cx="91" cy="54" r="17" fill="#fff" />
      <g fill="#292046" stroke="none">
        <ellipse cx="45" cy="57" rx="4.1" ry="6" />
        <ellipse cx="87" cy="57" rx="4.1" ry="6" />
        <circle cx="46" cy="54" r="1.5" fill="white" />
        <circle cx="88" cy="54" r="1.5" fill="white" />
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
      <path stroke="#f4ad2d" strokeWidth="4" d="m16 37 7 4M29 20l4 8M12 55l7-1" />
    </svg>
  );
}
