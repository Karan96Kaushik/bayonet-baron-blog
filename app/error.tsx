"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="shell py-28">
      <p className="kicker">Error</p>
      <h1 className="display mt-4 text-5xl md:text-6xl">This page didn’t load.</h1>
      <p className="mt-6 max-w-xl text-lg text-muted">
        The journal couldn’t be read just now. If Notion is connected, check the integration and try again.
      </p>
      {process.env.NODE_ENV === "development" ? (
        <pre className="mt-6 max-w-2xl overflow-x-auto text-sm text-muted">{error.message}</pre>
      ) : null}
      <button type="button" className="btn mt-8" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
