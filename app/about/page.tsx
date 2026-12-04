import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Karan Kaushik, known as Oki, is a London software engineer building chatbots, RAG research tools, and agentic workflows.",
  alternates: { canonical: "/about" },
};

const facts: { label: string; value: string; href?: string }[] = [
  { label: "Based", value: "London" },
  { label: "Builds", value: "Chatbots, RAG research tools, agentic workflows" },
  { label: "Stack", value: "Node.js, React, Python, AWS, Azure" },
  { label: "Also", value: "Flexible Power Systems and Shypmax" },
  { label: "GitHub", value: "Karan96Kaushik", href: site.github },
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.author,
    alternateName: site.alternateName,
    url: absoluteUrl("/about"),
    homeLocation: { "@type": "Place", name: "London" },
    sameAs: [site.github],
    jobTitle: "Software Engineer",
    description: site.description,
  };

  return (
    <div className="shell py-14 md:py-20">
      <JsonLd data={jsonLd} />
      <p className="kicker">About</p>
      <h1 className="display mt-4 text-6xl md:text-8xl">
        Oki is
        <span className="block italic text-accent">Karan Kaushik.</span>
      </h1>
      <div className="mt-10 grid gap-10 md:grid-cols-12">
        <div className="space-y-5 text-lg leading-relaxed md:col-span-7">
          <p>
            I’m a software engineer in London. I build AI systems people can finish a task with: chatbots, retrieval tools for research, and agentic workflows that know when to call a tool and when to stop.
          </p>
          <p>
            The work I trust is usually the unglamorous part. What gets retrieved. What a run is allowed to do. What the interface admits it does not know. This journal is where I write that down, because it rarely fits in a commit message.
          </p>
          <p>
            Day to day the stack is Node.js, React, Python, and the cloud — AWS and Azure. I also work with Flexible Power Systems and Shypmax.
          </p>
        </div>
        <dl className="md:col-span-5 md:border-l md:border-line md:pl-8">
          {facts.map((fact) => (
            <div key={fact.label} className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-line py-4">
              <dt className="kicker pt-1">{fact.label}</dt>
              <dd>
                {fact.href ? (
                  <a href={fact.href} className="underline decoration-accent underline-offset-4" rel="noreferrer noopener" target="_blank">
                    {fact.value}
                  </a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
