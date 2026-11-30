import type { Metadata } from "next";
import Link from "next/link";
import { faqs, site } from "@/lib/site-content";
import { ButtonLink, PageHero, Section, SectionHeading } from "@/components/marketing/ui";

export const metadata: Metadata = {
  title: `Help Center`,
  description:
    "Get help with your Faith In account: signing in, privacy, safety settings, groups, and reporting problems.",
};

const topics = [
  {
    title: "Signing in and your password",
    body: "Sign in with email, Google or Facebook. Use “Forgot password?” on the sign-in screen to reset it.",
    href: site.appPath,
    link: "Go to sign in",
  },
  {
    title: "Your profile and settings",
    body: "Change your name, photo, language and notification choices in Settings.",
    href: "/settings",
    link: "Open Settings",
  },
  {
    title: "Privacy and safety",
    body: "What we collect, what we never do with it, and how to post prayer requests anonymously.",
    href: "/privacy",
    link: "Read the Privacy Policy",
  },
  {
    title: "Community standards",
    body: "The rules every member agrees to, and how we handle content that breaks them.",
    href: "/terms",
    link: "Read the Terms",
  },
];

export default function HelpCenterPage() {
  return (
    <>
      <PageHero
        khmer="មជ្ឈមណ្ឌលជំនួយ"
        title="How can we help?"
        intro="Answers to common questions about using Faith In. If you can't find what you need, our team is one email away."
      />

      <Section tone="muted">
        <SectionHeading title="Help topics" />
        <div className="grid gap-5 sm:grid-cols-2">
          {topics.map((t) => (
            <div key={t.title} className="flex flex-col rounded-lg border border-charcoal-200 bg-white p-6 sm:p-7">
              <h3 className="text-lg font-semibold text-charcoal-900">{t.title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-charcoal-600">{t.body}</p>
              <Link href={t.href} className="mt-5 text-[15px] font-semibold text-brand-600 hover:text-brand-700 hover:underline">
                {t.link}
              </Link>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading title="Frequently asked questions" khmer="សំណួរដែលសួរញឹកញាប់" />
        <div className="max-w-3xl divide-y divide-charcoal-200 border-y border-charcoal-200">
          {faqs.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[17px] font-semibold text-charcoal-900 [&::-webkit-details-marker]:hidden">
                <span>
                  {item.question}
                  {item.khmerQuestion && (
                    <span className="mt-1 block font-khmer text-[15px] font-normal text-charcoal-500">{item.khmerQuestion}</span>
                  )}
                </span>
                <span className="mt-1 text-xl leading-none text-charcoal-400 group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-charcoal-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section tone="muted">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-charcoal-900">Still need help?</h2>
            <p className="mt-1 text-[15px] text-charcoal-600">
              Email <a className="font-semibold text-brand-600 hover:underline" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> and tell us what happened.
            </p>
          </div>
          <ButtonLink href="/contact" variant="secondary">Contact us</ButtonLink>
        </div>
      </Section>
    </>
  );
}
