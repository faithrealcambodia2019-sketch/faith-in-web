import type { Metadata } from "next";
import { site } from "@/lib/site-content";
import { EmailContactForm } from "@/components/marketing/EmailContactForm";
import { PageHero, Section } from "@/components/marketing/ui";

export const metadata: Metadata = {
  title: `Contact & Support`,
  description:
    "Get in touch with the Faith In team for general questions, support, church partnerships, testimony submissions, or feedback.",
};

const channels: { label: string; email: string; note: string }[] = [
  { label: "General & partnerships", email: site.contactEmail, note: "Questions, church partnerships and testimonies" },
  { label: "Member support", email: site.supportEmail, note: "Help with your account and feedback" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        khmer="ទំនាក់ទំនង"
        title="We'd love to hear from you."
        intro="Questions about Faith In, help with your account, or a church partnership: send us a message and our team will reply."
      />

      <Section tone="muted">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-5">
            {channels.map((c) => (
              <a
                key={c.email}
                href={`mailto:${c.email}`}
                className="block rounded-lg border border-charcoal-200 bg-white p-6 transition-colors hover:border-brand-300"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-charcoal-600">{c.label}</div>
                  <div className="mt-1 break-words text-base font-semibold text-brand-600">{c.email}</div>
                  <div className="mt-1 text-sm text-charcoal-600">{c.note}</div>
                </div>
              </a>
            ))}
            <div className="rounded-lg border border-charcoal-200 bg-white p-6 text-sm leading-relaxed text-charcoal-600">
              <p>Email is the most reliable way to reach us. Your email app lets you review every message before it is sent.</p>
            </div>
          </div>

          <div className="rounded-lg border border-charcoal-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-semibold text-charcoal-900">Send us a message</h2>
            <p className="mt-1 mb-6 text-[15px] text-charcoal-600">
              Fill in the form and your email app will open with the message ready to check and send.
            </p>
            <EmailContactForm destination={site.contactEmail} />
          </div>
        </div>
      </Section>
    </>
  );
}
