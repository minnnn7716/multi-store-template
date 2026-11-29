"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type NavbarProps = {
  name: string;
  slug: string;
  services: { id: string; label: string }[];
};

export default function Navbar({ name, slug, services }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  const anchorClass = "block rounded px-3 py-3 leading-snug wrap-anywhere underline-offset-4 hover:underline lg:max-w-52 lg:shrink-0 lg:truncate";

  return (
    <header
      data-store-navbar
      className="fixed inset-x-0 top-0 z-50 h-[var(--store-nav-height)] border-b border-slate-200 bg-white"
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          close();
          toggle.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-10">
        <Link href={`/${slug}`} onClick={close} className="min-w-0 shrink-0 max-w-[65%] truncate text-xl font-bold sm:text-2xl lg:max-w-[30%]">
          {name}
        </Link>
        <button
          type="button"
          ref={toggle}
          aria-label={open ? "關閉選單" : "開啟選單"}
          aria-expanded={open}
          aria-controls="store-navigation"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border border-slate-200 lg:hidden"
          onClick={() => setOpen(value => !value)}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
        <nav
          id="store-navigation"
          aria-label="店家導覽"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh_-_var(--store-nav-height))] flex-col overflow-y-auto border-b border-slate-200 bg-white px-5 py-2 text-sm font-semibold shadow-sm lg:static lg:flex lg:min-w-0 lg:flex-row lg:items-center lg:overflow-x-auto lg:border-0 lg:px-2 lg:shadow-none`}
        >
          {services.map(({ id, label }) => (
            <a key={id} href={`#service-${id}`} title={label} onClick={close} className={anchorClass}>{label}</a>
          ))}
          <a href="#contact" onClick={close} className={anchorClass}>聯絡資訊</a>
          <Link href="/" onClick={close} className={anchorClass}>所有店家</Link>
        </nav>
      </div>
    </header>
  );
}
