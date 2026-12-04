import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { JsonLd } from "@/components/json-ld";
import { ReadingProgress } from "@/components/reading-progress";
import { Renderer } from "@/components/renderer";
import { getPost, getPosts, neighbors } from "@/lib/posts";
import { absoluteUrl, site } from "@/lib/site";
import { formatDate, isoDateTime, tableOfContents, tagSlug } from "@/lib/text";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Not found" };
  const description = post.summary || site.description;
  return {
    title: post.title,
    description,
    alternates: { canonical: `/writing/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: isoDateTime(post.date),
      authors: [site.author],
      tags: post.tags,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await getPosts();
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();

  const toc = tableOfContents(post.blocks);
  const adjacent = neighbors(posts, post.slug);
  const url = absoluteUrl(`/writing/${post.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: isoDateTime(post.date),
    dateModified: isoDateTime(post.date),
    inLanguage: "en-GB",
    keywords: post.tags.join(", "),
    mainEntityOfPage: url,
    url,
    image: absoluteUrl(`/writing/${post.slug}/opengraph-image`),
    author: {
      "@type": "Person",
      name: site.author,
      alternateName: site.alternateName,
      url: absoluteUrl("/about"),
    },
    publisher: {
      "@type": "Person",
      name: site.author,
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <ReadingProgress />
      <article className="pb-8">
        <div id="article">
          <header className="shell pt-12 md:pt-16">
            <div className="max-w-3xl">
            <Link href="/writing" className="kicker hover:text-accent">
              ← Journal
            </Link>
            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link key={tag} href={`/tags/${tagSlug(tag)}`} className="kicker hover:text-accent">
                  {tag}
                </Link>
              ))}
            </div>
            <h1 className="display post-title mt-4">{post.title}</h1>
            {post.summary ? <p className="dek mt-6 text-muted">{post.summary}</p> : null}
            <p className="kicker mt-6">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden> · </span>
              <span>{post.readingMinutes} min read</span>
            </p>
            </div>
          </header>
          <div className="shell mt-10">
            <Cover post={post} priority className="aspect-[16/9] rounded-[1.4rem] border border-line" />
          </div>
          <div className="shell mt-12 grid gap-12 xl:grid-cols-[minmax(0,68ch)_16rem] xl:justify-start">
            <div className="min-w-0">
              {toc.length > 1 ? (
                <details className="mb-8 rounded-2xl border border-line px-4 py-3 xl:hidden">
                  <summary className="cursor-pointer kicker">On this page</summary>
                  <ol className="mt-4 space-y-2">
                    {toc.map((entry) => (
                      <li key={entry.id} className={entry.depth === 3 ? "pl-4" : undefined}>
                        <a href={`#${entry.id}`} className="text-sm hover:text-accent">
                          {entry.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              ) : null}
              <Renderer blocks={post.blocks} />
            </div>
            {toc.length > 1 ? (
              <aside className="hidden xl:block">
                <nav className="sticky top-28" aria-label="On this page">
                  <p className="kicker">On this page</p>
                  <ol className="mt-4 space-y-3 border-l border-line">
                    {toc.map((entry) => (
                      <li key={entry.id} className={entry.depth === 3 ? "pl-6" : "pl-4"}>
                        <a href={`#${entry.id}`} className="text-sm text-muted hover:text-ink">
                          {entry.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>
            ) : null}
          </div>
        </div>
        <nav className="shell mt-16 grid gap-4 border-t border-line pt-8 md:grid-cols-2" aria-label="More notes">
          {adjacent.older ? (
            <Link href={`/writing/${adjacent.older.slug}`} className="rounded-2xl border border-line p-5 hover:border-accent">
              <span className="kicker">Older</span>
              <span className="mt-2 block font-serif text-2xl tracking-tight">{adjacent.older.title}</span>
            </Link>
          ) : <span />}
          {adjacent.newer ? (
            <Link href={`/writing/${adjacent.newer.slug}`} className="rounded-2xl border border-line p-5 text-left hover:border-accent md:text-right">
              <span className="kicker">Newer</span>
              <span className="mt-2 block font-serif text-2xl tracking-tight">{adjacent.newer.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>
    </>
  );
}
