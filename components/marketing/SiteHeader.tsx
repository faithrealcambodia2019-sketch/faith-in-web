"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site, primaryNav } from "@/lib/site-content";
import { Menu, X } from "lucide-react";
import { BrandWordmark } from "./BrandWordmark";

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-charcoal-200 bg-white">
        <div className="fi-shell flex h-16 items-center justify-between gap-6">
          <Link href="/home" className="shrink-0" aria-label={`${site.name} home`}>
            <BrandWordmark textClassName="text-[1.35rem]" iconClassName="w-[1.05em] h-[1.05em]" />
          </Link>

          <nav className="hidden flex-1 items-center gap-7 md:flex" aria-label="Main">
            {primaryNav.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-[15px] transition-colors ${
                    isActive ? "font-semibold text-charcoal-900" : "font-medium text-charcoal-600 hover:text-charcoal-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-5 sm:flex">
            <Link href={site.appPath} className="text-[15px] font-medium text-charcoal-700 hover:text-charcoal-900">
              Sign in
            </Link>
            <Link
              href={site.appPath}
              className="inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-brand-600"
            >
              Join free
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-charcoal-700 hover:bg-charcoal-100 sm:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col overflow-y-auto border-t border-charcoal-200 bg-white px-4 py-4 sm:hidden"
        >
          <nav className="flex flex-col divide-y divide-charcoal-100" aria-label="Main">
            {primaryNav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-2 py-4 text-[17px] ${
                  pathname === link.href ? "font-semibold text-brand-600" : "font-medium text-charcoal-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto grid gap-3 border-t border-charcoal-200 pt-4">
            <Link
              href={site.appPath}
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-12 items-center justify-center rounded-lg bg-brand-500 text-base font-semibold text-white"
            >
              Join free
            </Link>
            <Link
              href={site.appPath}
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-12 items-center justify-center rounded-lg border border-charcoal-200 text-base font-semibold text-charcoal-900"
            >
              Sign in
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
