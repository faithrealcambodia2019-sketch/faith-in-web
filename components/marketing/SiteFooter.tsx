import Link from "next/link";
import { site, footerNav } from "@/lib/site-content";
import { BrandWordmark } from "./BrandWordmark";

export function SiteFooter() {
  return (
    <footer className="border-t border-charcoal-200 bg-charcoal-50">
      <div className="fi-shell py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/home" aria-label={`${site.name} home`}>
              <BrandWordmark textClassName="text-xl" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-charcoal-600">
              A free, ad-free Christian community for Scripture, prayer and fellowship, in Khmer and English.
            </p>
          </div>

          {footerNav.map((col) => (
            <div key={col.title}>
              <h2 className="text-sm font-semibold text-charcoal-900">{col.title}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-charcoal-600 hover:text-charcoal-900 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-charcoal-200 pt-6 text-sm text-charcoal-500 md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {site.legalName} All rights reserved.
          </p>
          <p className="font-khmer text-charcoal-600">
            «ដ្បិតព្រះទ្រង់ស្រឡាញ់មនុស្សលោក ដល់ម៉្លេះបានជាទ្រង់ប្រទានព្រះរាជបុត្រាទ្រង់តែ១» — យ៉ូហាន ៣:១៦
          </p>
        </div>
      </div>
    </footer>
  );
}
