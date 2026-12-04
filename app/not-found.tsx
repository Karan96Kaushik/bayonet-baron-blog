import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-28">
      <p className="kicker">404</p>
      <h1 className="display mt-4 text-5xl md:text-7xl">This note isn’t here.</h1>
      <p className="mt-6 max-w-xl text-lg text-muted">
        The slug may have changed in Notion, or the page was never published.
      </p>
      <Link href="/writing" className="btn mt-8">
        Back to the journal
      </Link>
    </div>
  );
}
