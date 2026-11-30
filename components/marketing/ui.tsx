import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Shared building blocks for the public pages. Every marketing page is built
 * from these so headings, spacing, cards and buttons look the same everywhere:
 * white and light-slate surfaces, one blue accent, 1px borders, no gradients.
 */

type ButtonLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "light";
  arrow?: boolean;
};

export function ButtonLink({ href, children, variant = "primary", arrow = false }: ButtonLinkProps) {
  const styles = {
    primary: "bg-brand-500 text-white hover:bg-brand-600 border-brand-500 hover:border-brand-600",
    secondary: "bg-white text-charcoal-900 border-charcoal-200 hover:border-charcoal-300 hover:bg-charcoal-50",
    light: "bg-white text-charcoal-900 border-white hover:bg-charcoal-100",
  }[variant];
  const className = `inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-5 text-[15px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${styles}`;
  const content = (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
    </>
  );
  if (href.startsWith("#") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

/** The Khmer name of a page or section, shown quietly under its English heading. */
export function KhmerLine({ children }: { children?: string }) {
  if (!children) return null;
  return <p className="mt-3 font-khmer text-[17px] text-charcoal-500">{children}</p>;
}

type PageHeroProps = {
  khmer?: string;
  title: React.ReactNode;
  intro: React.ReactNode;
  children?: React.ReactNode;
};

/** Top of every public page: label, headline, one paragraph, optional buttons. */
export function PageHero({ khmer, title, intro, children }: PageHeroProps) {
  return (
    <section className="border-b border-charcoal-200 bg-white">
      <div className="fi-shell py-14 sm:py-20">
        <div className="max-w-3xl">
          <h1 className="font-serif text-[2.25rem] font-semibold leading-[1.12] tracking-[-0.01em] text-charcoal-900 sm:text-5xl">
            {title}
          </h1>
          <KhmerLine>{khmer}</KhmerLine>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-charcoal-600">{intro}</p>
          {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
}

type SectionProps = {
  children: React.ReactNode;
  tone?: "white" | "muted";
  id?: string;
  className?: string;
};

export function Section({ children, tone = "white", id, className = "" }: SectionProps) {
  const bg = tone === "muted" ? "bg-charcoal-50 border-y border-charcoal-200" : "bg-white";
  return (
    <section id={id} className={`${bg} scroll-mt-20 ${className}`}>
      <div className="fi-shell py-16 sm:py-20">{children}</div>
    </section>
  );
}

type SectionHeadingProps = {
  khmer?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "left" | "center";
};

export function SectionHeading({ khmer, title, intro, align = "left" }: SectionHeadingProps) {
  const center = align === "center";
  return (
    <div className={`mb-10 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <h2 className="font-serif text-[1.75rem] font-semibold leading-tight text-charcoal-900 sm:text-[2rem]">
        {title}
      </h2>
      <KhmerLine>{khmer}</KhmerLine>
      {intro && <p className="mt-4 text-[17px] leading-relaxed text-charcoal-600">{intro}</p>}
    </div>
  );
}

type CardProps = {
  title: React.ReactNode;
  kicker?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function Card({ title, kicker, children, footer }: CardProps) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-charcoal-200 bg-white p-6 sm:p-7">
      <h3 className="font-serif text-xl font-semibold leading-snug text-charcoal-900">{title}</h3>
      {kicker && <div className="mt-1 font-khmer text-[14px] text-charcoal-500">{kicker}</div>}
      <div className="mt-3 flex-1 text-[15px] leading-relaxed text-charcoal-600">{children}</div>
      {footer && <div className="mt-6 border-t border-charcoal-100 pt-4">{footer}</div>}
    </div>
  );
}

type CtaBandProps = {
  title: React.ReactNode;
  intro: React.ReactNode;
  children: React.ReactNode;
};

/** Closing call to action: a calm navy band, used once at the end of a page. */
export function CtaBand({ title, intro, children }: CtaBandProps) {
  return (
    <section className="bg-white">
      <div className="fi-shell pb-16 sm:pb-20">
        <div className="rounded-lg border-t-4 border-[#A87C2C] bg-[#172038] px-6 py-12 text-center sm:px-12 sm:py-14">
          <h2 className="font-serif text-[1.75rem] font-semibold leading-tight text-white sm:text-[2rem]">{title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-[#D5DBEA]">{intro}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>
        </div>
      </div>
    </section>
  );
}
