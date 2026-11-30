import type { Metadata } from "next";
import { site } from "@/lib/site-content";
import { EmailContactForm } from "@/components/marketing/EmailContactForm";
import { ButtonLink, Card, PageHero, Section, SectionHeading } from "@/components/marketing/ui";

export const metadata: Metadata = {
  title: `For Churches & Ministries`,
  description:
    "Equip your church with modern digital discipleship tools, sermon media templates, coordinated prayer chains, and bilingual Scripture study tools.",
};

const tools = [
  {
    title: "Congregation prayer chains",
    body: "Gather prayer for sick members, missionary families and outreach, on private or moderated prayer boards.",
  },
  {
    title: "Bilingual youth Bible study",
    body: "Bridge the language gap between first-generation parents and diaspora youth with Khmer and English Scripture side by side.",
  },
  {
    title: "Sermon audio and devotionals",
    body: "Share short devotionals, pastor reflections and weekly announcements straight to members' phones.",
  },
];

const steps = [
  { n: "1", title: "Tell us about your church", body: "Send a short message using the form below." },
  { n: "2", title: "We reply with next steps", body: "Our team gets back to you about getting your church started." },
  { n: "3", title: "Invite your members", body: "Share one link. Members join free on any phone." },
];

export default function ForChurchesPage() {
  return (
    <>
      <PageHero
        khmer="សម្រាប់ក្រុមជំនុំ"
        title="Discipleship tools for your church, all week long."
        intro="Connect youth, families and members abroad through bilingual Scripture study, shared prayer and encouraging media. Free for every church."
      >
        <ButtonLink href="#partner-form" arrow>Partner with us</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">Talk to our team</ButtonLink>
      </PageHero>

      <Section tone="muted">
        <SectionHeading
          khmer="ឧបករណ៍បម្រើការ"
          title="How Faith In supports your congregation"
          intro="Tools that build personal spiritual habits and support pastoral care beyond Sunday morning."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {tools.map((t) => (
            <Card key={t.title} title={t.title}>
              {t.body}
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading title="Three simple steps" />
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="border-t-2 border-brand-500 pt-5">
              <span className="text-sm font-semibold text-brand-600">Step {s.n}</span>
              <h3 className="mt-2 text-lg font-semibold text-charcoal-900">{s.title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-charcoal-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="partner-form" tone="muted">
        <div className="mx-auto max-w-2xl rounded-lg border border-charcoal-200 bg-white p-6 sm:p-10">
          <SectionHeading
            title="Connect your church with Faith In"
            intro="Tell us about your ministry. Your email app will open with the message ready for you to check and send."
          />
          <EmailContactForm destination={site.contactEmail} variant="church" />
        </div>
      </Section>
    </>
  );
}
