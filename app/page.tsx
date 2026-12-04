import Link from "next/link";
import { Cover } from "@/components/cover";
import { JsonLd } from "@/components/json-ld";
import { Marquee } from "@/components/marquee";
import { PostList } from "@/components/post-list";
import { getPosts } from "@/lib/posts";
import { absoluteUrl, site } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getPosts();
  const featured = posts[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: site.name,
        url: site.url,
        description: site.description,
        author: { "@id": absoluteUrl("/#karan") },
        inLanguage: "en-GB",
      },
      {
        "@type": "Person",
        "@id": absoluteUrl("/#karan"),
        name: site.author,
        alternateName: site.alternateName,
        url: absoluteUrl("/about"),
        homeLocation: { "@type": "Place", name: "London" },
        sameAs: [site.github],
        jobTitle: "Software Engineer",
        description: site.description,
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden">
        <div className="shell relative grid items-end gap-12 py-12 lg:min-h-[calc(100svh-4.25rem)] lg:grid-cols-12 lg:gap-10 lg:py-16">
          <p
            aria-hidden
            className="pointer-events-none absolute -right-6 bottom-0 hidden select-none font-serif text-[20vw] italic leading-none text-ink/5 lg:block"
          >
            Oki
          </p>
          <div className="relative lg:col-span-7">
            <p className="kicker rise">London · Software engineer</p>
            <div className="rule mt-5 h-px w-24 bg-accent" />
            <h1 className="display hero-title rise rise-1 mt-6">
              <span className="block">Field notes</span>
              <span className="block">on systems</span>
              <em className="block text-accent">that think.</em>
            </h1>
            <p className="rise rise-2 mt-8 max-w-xl text-lg leading-relaxed text-muted">
              A journal by {site.author} on chatbots, retrieval, and agentic workflows — the distance between a demo and a system you can leave running.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
              <Link href="/writing" className="btn">
                Read the journal
              </Link>
              <Link href="/about" className="btn-ghost">
                About Oki
              </Link>
            </div>
          </div>
          {featured ? (
            <Link
              href={`/writing/${featured.slug}`}
              className="card-lift group relative block overflow-hidden rounded-[1.6rem] border border-line bg-paper lg:col-span-5"
            >
              <Cover post={featured} priority className="aspect-[5/4] border-b border-line" />
              <div className="p-5 md:p-6">
                <p className="kicker">Latest · {featured.readingMinutes} min</p>
                <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight">{featured.title}</h2>
                <p className="mt-3 line-clamp-3 text-muted">{featured.summary}</p>
              </div>
            </Link>
          ) : null}
        </div>
      </section>
      <Marquee />
      <section className="shell scroll-reveal py-16 md:py-24" aria-labelledby="journal-heading">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="kicker">The journal</p>
            <h2 id="journal-heading" className="display mt-3 text-5xl md:text-6xl">
              Recent notes
            </h2>
          </div>
          <Link href="/writing" className="kicker shrink-0 hover:text-accent">
            All writing
          </Link>
        </div>
        <PostList posts={posts} />
      </section>
      <section className="border-t border-line">
        <div className="shell grid gap-8 py-16 md:grid-cols-12 md:py-24">
          <p className="kicker md:col-span-3">About</p>
          <div className="md:col-span-8">
            <p className="display text-4xl leading-[1.05] md:text-5xl">
              Karan Kaushik builds AI systems that have to <em className="text-accent">earn their keep</em>.
            </p>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Chatbots, research tools, and agentic workflows, written from London. The public stack is Node, React, Python, AWS, and Azure.
            </p>
            <Link href="/about" className="btn mt-8">
              Read the bio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
