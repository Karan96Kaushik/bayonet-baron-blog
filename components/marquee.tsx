const phrases = ["Chatbots", "Retrieval", "Agentic workflows", "Evaluation", "Research tools", "London"];

export function Marquee() {
  const row = (
    <span className="flex items-center gap-8 pr-8">
      {phrases.map((phrase) => (
        <span key={phrase} className="flex items-center gap-8">
          <span>{phrase}</span>
          <span aria-hidden className="text-accent">
            ·
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <div className="overflow-hidden border-y border-line">
      <div className="marquee-track flex w-max py-4 font-mono text-[0.72rem] tracking-[0.22em] text-muted uppercase">
        {row}
        <span className="flex items-center gap-8 pr-8" aria-hidden="true">
          {phrases.map((phrase) => (
            <span key={phrase} className="flex items-center gap-8">
              <span>{phrase}</span>
              <span className="text-accent">·</span>
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
