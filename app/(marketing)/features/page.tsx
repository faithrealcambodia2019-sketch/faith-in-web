import type { Metadata } from "next";
import Link from "next/link";
import { site, features } from "@/lib/site-content";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink, Card, CtaBand, PageHero, Section, SectionHeading } from "@/components/marketing/ui";

export const metadata: Metadata = {
  title: `Features`,
  description:
    "Explore all Faith In features: bilingual Khmer–English Bible study, spoken audio devotionals, global prayer sanctuary, scripture card designer, and Christian ministry jobs.",
};

const hrefFor: Record<string, string> = {
  "bible-study": "/bible",
  "ministry-jobs": "/jobs",
  "scripture-studio": "/studio",
};

const differences = [
  {
    title: "No ads, no tracking",
    body: "No third-party trackers, no behavioural ads, and we never sell your spiritual journey to marketers.",
  },
  {
    title: "Truly bilingual",
    body: "Typography tuned for Khmer script, with comfortable line heights for reading both languages side by side.",
  },
  {
    title: "Fast on any phone",
    body: "Built mobile-first to load quickly on slow connections in Cambodia, North America, Europe and Asia.",
  },
];

const fellowship = [
  "Private one-to-one messaging",
  "Follow Bible channels, pastors and Christian friends",
  "Privacy-first member search",
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        khmer="មុខងារទាំងអស់"
        title="Everything you need for your walk with Christ."
        intro="Khmer and English Scripture side by side, spoken blessings, a prayer wall and a trusted Christian network, all in one calm, ad-free place."
      >
        <ButtonLink href={site.appPath} arrow>Join Faith In free</ButtonLink>
        <ButtonLink href="/bible" variant="secondary">Open the Bible</ButtonLink>
      </PageHero>

      <Section tone="muted">
        <SectionHeading title="One app, six tools for your faith" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card
              key={f.slug}
              kicker={f.khmerTitle}
              title={f.title}
              footer={
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-charcoal-500">{f.category}</span>
                  <Link
                    href={hrefFor[f.slug] ?? site.appPath}
                    className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              }
            >
              {f.detail}
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            khmer="ការប្រកបគ្នា"
            title="Stay close to the people who matter to your faith."
            intro="Keep up with ministry friends, find community leaders and start encouraging conversations."
          />
          <ul className="divide-y divide-charcoal-200 rounded-lg border border-charcoal-200">
            {fellowship.map((item) => (
              <li key={item} className="flex items-center gap-4 p-5 text-[15px] font-medium text-charcoal-800">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeading
          khmer="ភាពខុសប្លែក"
          title="Built differently from the ground up"
          intro="Traditional social media is loud and commercial. Faith In is built to be calm and focused."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {differences.map((d) => (
            <Card key={d.title} title={d.title}>
              {d.body}
            </Card>
          ))}
        </div>
      </Section>

      <div className="bg-white pt-16 sm:pt-20" />
      <CtaBand
        title="Ready to try Faith In?"
        intro="Create your free account and find a peaceful place for Scripture, prayer and encouragement."
      >
        <ButtonLink href={site.appPath} variant="light" arrow>Create free account</ButtonLink>
      </CtaBand>
    </>
  );
}
