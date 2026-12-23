"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { ThemeToggle, UserProfileDropdown } from "@/components/shared";
import { useAuth } from "@/context/AuthContext";
import { Brand } from "./Brand";
import styles from "./Landing.module.css";

const links = [
  { href: "/#demo", label: "Try a question" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Practice" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const signedIn = isAuthenticated && !!user;
  const dashboard = user?.role?.toUpperCase() === "ADMIN" ? "/dashboard/admin" : "/dashboard/user";

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  const action = (signedIn || pathname !== "/level-test") && (
    <Link href={signedIn ? dashboard : "/level-test"} className={`${styles.primary} ${styles.compact}`}>
      {signedIn ? "Dashboard" : "Get started"}
      <ArrowRight size={16} aria-hidden />
    </Link>
  );

  return (
    <header
      ref={header}
      className={`${styles.site} sticky top-0 z-40 border-b border-border text-sm font-medium`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }}
    >
      <div className={`${styles.wrap} flex h-16 items-center justify-between gap-4 lg:h-20`}>
        <Brand />
        <nav aria-label="Main navigation" className="hidden gap-5 text-ink-soft lg:flex xl:gap-9">
          {links.map(({ href, label }) => <a key={href} href={href} className={styles.link}>{label}</a>)}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3 xl:gap-5">
          <ThemeToggle defaultTheme="light" className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-[var(--tint)]" />
          {signedIn ? <UserProfileDropdown /> : <Link href="/login" className={styles.link}>Log in</Link>}
          {action && <div className="hidden lg:block">{action}</div>}
          <button
            ref={toggle}
            type="button"
            className="grid size-10 place-items-center lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-paper px-[5%] pb-5 shadow-sm lg:hidden"
      >
        {links.map(({ href, label }) => <a key={href} href={href} className="block border-t border-border py-4">{label}</a>)}
        {action}
      </nav>
    </header>
  );
}
