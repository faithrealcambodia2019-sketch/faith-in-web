import type { Metadata } from "next";
import { site } from "@/lib/site-content";
import { Check } from "lucide-react";
import { ButtonLink, Card, CtaBand, PageHero, Section, SectionHeading } from "@/components/marketing/ui";

export const metadata: Metadata = {
  title: `About Us & Mission`,
  description:
    "Learn about Faith In: our mission, our values, and our commitment to building a premier digital sanctuary for the global Church.",
};

const stats = [
  { label: "Founded", value: "2019" },
  { label: "Languages", value: "Khmer & English" },
  { label: "Pricing", value: "Free" },
  { label: "Advertising", value: "None" },
];

const values = [
  {
    title: "Biblically grounded",
    description: "Every feature and community guideline is rooted in the authority of Scripture and historic Christian orthodoxy.",
  },
  {
    title: "Serving the diaspora",
    description: "Connecting believers across borders, from Southeast Asia to the US, Europe, and Australia.",
  },
  {
    title: "Private by design",
    description: "We never sell user data, track for advertising, or employ manipulative algorithms.",
  },
  {
    title: "Mission-driven",
    description: "Our measure of success is spiritual growth, not screen time or daily active users.",
  },
];

const beliefs = [
  {
    title: "The Triune God",
    description: "We believe in one God, eternally existing in three distinct persons: Father, Son, and Holy Spirit.",
  },
  {
    title: "Authority of Scripture",
    description: "The 66 books of the Bible are the inspired, infallible, and authoritative Word of God.",
  },
  {
    title: "Salvation by grace",
    description: "Salvation is a free gift from God, received through faith alone in Jesus Christ.",
  },
  {
    title: "The Church",
    description: "We are called to proclaim the Gospel, make disciples, and live in holiness.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        khmer="អំពីយើង"
        title="A digital home for the global Church."
        intro="Faith In is a bilingual platform for spiritual growth, Scripture study and genuine Christian community, for Khmer and English speakers wherever they live."
      >
        <ButtonLink href={site.appPath} arrow>Join Faith In</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">Contact the team</ButtonLink>
      </PageHero>

      <section className="border-b border-charcoal-200 bg-white">
        <dl className="fi-shell grid grid-cols-2 md:grid-cols-4">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-8 ${idx % 2 === 1 ? "pl-6 border-l border-charcoal-200" : ""} ${idx >= 2 ? "border-t border-charcoal-200 md:border-t-0" : ""} md:pl-6 ${idx === 0 ? "md:pl-0" : "md:border-l md:border-charcoal-200"}`}
            >
              <dt className="text-[13px] font-medium text-charcoal-500">{stat.label}</dt>
              <dd className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section id="vision" tone="muted">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading title="Quiet reflection and real fellowship, in one place." />
            <div className="-mt-4 space-y-4 text-[17px] leading-relaxed text-charcoal-600">
              <p>
                Social media is loud and commercial. Believers deserve a dedicated space for quiet reflection and
                meaningful fellowship.
              </p>
              <p>
                Our mission is to provide a carefully designed, distraction-free place where the Word of God is central
                and every conversation is marked by grace and truth.
              </p>
              <p>
                We bridge Khmer and English so language is never a barrier to good theological resources or to
                connecting with the wider body of Christ.
              </p>
            </div>
          </div>
          <figure className="rounded-lg border border-charcoal-200 bg-white p-8">
            <p className="text-[13px] font-semibold text-brand-600">Our foundation verse</p>
            <blockquote className="mt-4 font-serif text-2xl leading-snug text-charcoal-900">
              &ldquo;For God so loved the world, that he gave his only Son, that whoever believes in him should not
              perish but have eternal life.&rdquo;
            </blockquote>
            <figcaption className="mt-6 border-t border-charcoal-100 pt-4 text-sm font-medium text-charcoal-600">
              John 3:16 <span className="font-khmer text-charcoal-500">· យ៉ូហាន ៣:១៦</span>
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section id="ethics">
        <SectionHeading
          title="How we build and look after the community"
          intro="The guidelines behind every feature we ship and every decision we make about the community."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((val) => (
            <Card key={val.title} title={val.title}>
              {val.description}
            </Card>
          ))}
        </div>
      </Section>

      <Section tone="muted">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              title="What we believe"
              intro="We stand within historic Christian orthodoxy and hold to the essential truths of the biblical Gospel."
            />
          </div>
          <ul className="divide-y divide-charcoal-200 rounded-lg border border-charcoal-200 bg-white lg:col-span-8">
            {beliefs.map((belief) => (
              <li key={belief.title} className="flex gap-4 p-6">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-semibold text-charcoal-900">{belief.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-charcoal-600">{belief.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <div className="pt-16 sm:pt-20 bg-white" />
      <CtaBand
        title="Partner with our ministry"
        intro="Whether you lead a church and need discipleship tools, or you are looking for a reverent online community, you are welcome here."
      >
        <ButtonLink href={site.appPath} variant="light" arrow>Join Faith In</ButtonLink>
        <ButtonLink href="/for-churches" variant="primary">For churches</ButtonLink>
      </CtaBand>
    </>
  );
}
