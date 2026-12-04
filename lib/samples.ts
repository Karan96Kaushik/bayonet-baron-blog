import type { Block, Inline, Post } from "./types";
import { plainText, readingMinutes } from "./text";

const t = (text: string, extra?: Partial<Inline>): Inline => ({ text, ...extra });

function finish(post: Omit<Post, "readingMinutes">): Post {
  const words = `${post.title} ${post.summary} ${plainText(post.blocks)}`;
  return { ...post, readingMinutes: readingMinutes(words) };
}

const retrieval: Block[] = [
  {
    id: "retrieval-1",
    type: "paragraph",
    rich: [
      t("Most retrieval systems fail in the corpus, not in the model. You can feel it when the answer is fluent and still wrong: the passage that would have corrected it was never a candidate. A research tool is a set of decisions about what is allowed to enter the prompt, made long before anyone types a question."),
    ],
  },
  {
    id: "retrieval-2",
    type: "paragraph",
    rich: [
      t("I treat those decisions as product work. Chunk size, metadata, and the refusal to retrieve are interface choices. They decide what the system can know, and what it will have to admit it does not."),
    ],
  },
  {
    id: "retrieval-3",
    type: "heading_2",
    rich: [t("Start from the question, not the index")],
  },
  {
    id: "retrieval-4",
    type: "paragraph",
    rich: [
      t("The tempting order is to embed everything you have and see what comes back. That produces a demo. It does not produce a tool a researcher will trust on a Thursday afternoon, with a real question and a meeting in twenty minutes."),
    ],
  },
  {
    id: "retrieval-5",
    type: "paragraph",
    rich: [
      t("Write the questions first. Ten is enough if they are the ones people actually ask. For each one, mark the document that should have been cited and the document that should not have been. The rest of the system is an attempt to make that list boring."),
    ],
  },
  {
    id: "retrieval-6",
    type: "bulleted_list_item",
    rich: [t("A question the corpus can answer, with the passage named.")],
  },
  {
    id: "retrieval-7",
    type: "bulleted_list_item",
    rich: [t("A question the corpus cannot answer, where silence is the correct behaviour.")],
  },
  {
    id: "retrieval-8",
    type: "bulleted_list_item",
    rich: [t("A question that is almost answered by a neighbour document, which is where ranking usually lies.")],
  },
  {
    id: "retrieval-9",
    type: "callout",
    icon: "▸",
    color: "orange_background",
    rich: [
      t("If you cannot name the document a sentence came from, you do not have a research tool. You have a chatbot with extra steps."),
    ],
  },
  {
    id: "retrieval-10",
    type: "heading_2",
    rich: [t("Diversity beats another point of precision")],
  },
  {
    id: "retrieval-11",
    type: "paragraph",
    rich: [
      t("The top of a similarity list is often five chunks of the same page. The model then quotes that page with great confidence and misses the caveat two documents away. I would rather spend the context window on "),
      t("different sources", { italic: true }),
      t(" than on a tighter score."),
    ],
  },
  {
    id: "retrieval-12",
    type: "paragraph",
    rich: [
      t("A small filter does more for the answer than a new embedding model. Keep the best hit from each source until the window is full:"),
    ],
  },
  {
    id: "retrieval-13",
    type: "code",
    language: "typescript",
    caption: "One hit per source, in rank order, until the budget is spent.",
    code: `type Hit = { id: string; source: string; score: number };

export function diversify(hits: Hit[], limit: number): Hit[] {
  const seen = new Set<string>();
  const picked: Hit[] = [];

  for (const hit of hits) {
    if (seen.has(hit.source)) continue;
    seen.add(hit.source);
    picked.push(hit);
    if (picked.length === limit) break;
  }

  return picked;
}`,
  },
  {
    id: "retrieval-14",
    type: "paragraph",
    rich: [
      t("This is not a retrieval paper. It is a product constraint: the reader should be able to see disagreement. Five copies of one paragraph cannot disagree with themselves."),
    ],
  },
  {
    id: "retrieval-15",
    type: "image",
    src: "/images/retrieval-sketch.svg",
    alt: "A diagram of a question entering a corpus, then a ranked set of passages, then an answer that cites them.",
    caption: "The loop worth debugging: question, corpus, rank, then the answer.",
  },
  {
    id: "retrieval-16",
    type: "quote",
    rich: [
      t("Retrieval is the editorial layer. The model is just the last person in the room, and it will speak whether or not it was handed the right pages."),
    ],
  },
  {
    id: "retrieval-17",
    type: "heading_2",
    rich: [t("What I refuse to retrieve")],
  },
  {
    id: "retrieval-18",
    type: "paragraph",
    rich: [
      t("A corpus grows by accident. Someone exports a drive, a wiki, a mailbox. Half of it is drafts, duplicates, and notes that contradict the page that replaced them. Ranking will surface the draft, because the draft uses the same words as the question and often uses them more loosely."),
    ],
  },
  {
    id: "retrieval-19",
    type: "numbered_list_item",
    rich: [t("Drop anything without an owner and a date. Undated text has no way to lose an argument to a newer page.")],
  },
  {
    id: "retrieval-20",
    type: "numbered_list_item",
    rich: [t("Prefer the canonical source over the summary of it. Meeting notes that paraphrase a spec will outrank the spec.")],
  },
  {
    id: "retrieval-21",
    type: "numbered_list_item",
    rich: [t("Keep a denylist. Some documents are in the corpus because they were easy to export, not because anyone should quote them.")],
  },
  {
    id: "retrieval-22",
    type: "toggle",
    rich: [t("The trace I keep for every answer")],
    children: [
      {
        id: "retrieval-23",
        type: "paragraph",
        rich: [
          t("Question, the hits actually shown to the model, the hits retrieved and then cut, and the sentence in the answer with its citation. When a user says “this is wrong”, I want to know whether the corpus, the ranker, or the wording failed. Those are three different bugs, and a single thumbs-down collapses them."),
        ],
      },
    ],
  },
  { id: "retrieval-24", type: "divider" },
  {
    id: "retrieval-25",
    type: "bookmark",
    url: "https://arxiv.org/abs/2005.11401",
    caption: "The paper that named the pattern. The product work is everything after the diagram.",
  },
  {
    id: "retrieval-26",
    type: "paragraph",
    rich: [
      t("None of this is an argument against better models. It is an argument for earning the right to use one. A research tool should be able to show its working. If it cannot, it is a demo, and demos do not belong in someone else's decision."),
    ],
  },
];

const agents: Block[] = [
  {
    id: "agents-1",
    type: "paragraph",
    rich: [
      t("An agent is a loop with a budget. The interesting design is not the list of tools. It is the moment the loop is required to stop, and the shape of the thing it must hand back when it does."),
    ],
  },
  {
    id: "agents-2",
    type: "paragraph",
    rich: [
      t("I have watched workflows that could call a search tool, a calendar, a code interpreter, and a second model, and still could not finish. They were not short of capability. They were short of a definition of done. Every extra tool made the unfinished state more plausible."),
    ],
  },
  {
    id: "agents-3",
    type: "heading_2",
    rich: [t("Done is a contract")],
  },
  {
    id: "agents-4",
    type: "paragraph",
    rich: [
      t("Before wiring a tool, write the object the user is waiting for. A researched brief. A diff. A row updated. If you cannot point at it, the agent will produce activity instead: more searches, more plans, a paragraph that says it looked into things."),
    ],
  },
  {
    id: "agents-5",
    type: "callout",
    icon: "▸",
    rich: [
      t("A tool call is a side effect. Side effects need a reason, a budget, and a way to be undone or at least explained. “The model decided to” is not a reason you can operate."),
    ],
  },
  {
    id: "agents-6",
    type: "heading_2",
    rich: [t("Stop conditions I actually ship")],
  },
  {
    id: "agents-7",
    type: "to_do",
    checked: true,
    rich: [t("A maximum number of steps, small enough that a failure is still readable.")],
  },
  {
    id: "agents-8",
    type: "to_do",
    checked: true,
    rich: [t("A maximum spend, counted in tokens or in money, checked before the next call.")],
  },
  {
    id: "agents-9",
    type: "to_do",
    checked: true,
    rich: [t("A schema for the final object. If it does not validate, the run failed, even if the prose looks finished.")],
  },
  {
    id: "agents-10",
    type: "to_do",
    checked: false,
    rich: [t("A human gate on anything that writes outside the sandbox. Reading can be eager. Writing should be shy.")],
  },
  {
    id: "agents-11",
    type: "code",
    language: "python",
    caption: "The loop is boring on purpose. The exit reasons are the product.",
    code: `def run(task, tools, budget):
    trace = []
    for step in range(budget.max_steps):
        decision = task.policy(trace)
        if decision.done:
            return task.finish(trace)
        if not budget.allow(decision):
            return task.stop("budget", trace)
        observation = tools.call(decision.tool, decision.args)
        trace.append((decision, observation))
    return task.stop("max_steps", trace)`,
  },
  {
    id: "agents-12",
    type: "heading_3",
    rich: [t("What the trace is for")],
  },
  {
    id: "agents-13",
    type: "paragraph",
    rich: [
      t("When a run is wrong, I do not want a story about it. I want the step where the world and the model diverged: a tool that returned an empty list, a date parsed in the wrong zone, a search that looked confident because the query repeated the user's words back at the index."),
    ],
  },
  {
    id: "agents-14",
    type: "quote",
    rich: [t("If the agent cannot explain why it stopped, it did not stop. It was cut off, and those are different events.")],
  },
  {
    id: "agents-15",
    type: "paragraph",
    rich: [
      t("The workflows I trust are the ones a colleague can replay from the trace without asking me what I meant. That is a higher bar than a successful demo, and it is the one worth building toward."),
    ],
  },
];

const chatbot: Block[] = [
  {
    id: "chat-1",
    type: "paragraph",
    rich: [
      t("A chat box is a promise. It says: type the way you talk, and something competent will answer. Most of the damage in a chatbot project comes from accepting that promise without writing the smaller one underneath it."),
    ],
  },
  {
    id: "chat-2",
    type: "paragraph",
    rich: [
      t("The smaller promise is specific. This bot can book a desk, or explain a policy, or search a library. It cannot do the adjacent thing, and the interface has to be able to say so without theatrics. Apology is not a product."),
    ],
  },
  {
    id: "chat-3",
    type: "heading_2",
    rich: [t("Show the boundary before the first message")],
  },
  {
    id: "chat-4",
    type: "paragraph",
    rich: [
      t("The empty state is the contract. Three example questions that work, and one sentence on what the bot will not attempt. If the examples are cute rather than true, people learn the wrong product and then blame the model for their lesson."),
    ],
  },
  {
    id: "chat-5",
    type: "bulleted_list_item",
    rich: [t("Name the corpus or the system of record. “I answer from the staff handbook, updated on Mondays.”")],
  },
  {
    id: "chat-6",
    type: "bulleted_list_item",
    rich: [t("Name the action, if there is one. Reading and doing are different products and should not share a tone of voice.")],
  },
  {
    id: "chat-7",
    type: "bulleted_list_item",
    rich: [t("Name the handoff. A person, a form, a phone number. A bot that ends in a shrug has failed the conversation it started.")],
  },
  {
    id: "chat-8",
    type: "heading_2",
    rich: [t("Citations are part of the sentence")],
  },
  {
    id: "chat-9",
    type: "paragraph",
    rich: [
      t("A footnote the user cannot open is decoration. If the answer depends on a document, the document should be one click away, at the claim, not gathered in a tray labelled “sources” that nobody expands. I would rather show a shorter answer with a real link than a long one with a vibe of research."),
    ],
  },
  {
    id: "chat-10",
    type: "callout",
    icon: "▸",
    rich: [
      t("Confidence is a design problem. If the system is unsure, the layout should get quieter: fewer claims, an explicit gap, a next step. Do not let the type size stay the same while the ground disappears."),
    ],
  },
  {
    id: "chat-11",
    type: "quote",
    rich: [
      t("The model will fill a silence. The interface's job is to leave less silence that it is allowed to fill."),
    ],
  },
  {
    id: "chat-12",
    type: "paragraph",
    rich: [
      t("Chat is a fine interface when the task is a conversation. It is a poor interface when the task is a form, a comparison, or a record that should exist whether or not anyone was charming. I start by asking which of those I am actually building. The text box is the last decision, not the first."),
    ],
  },
];

const evaluation: Block[] = [
  {
    id: "eval-1",
    type: "paragraph",
    rich: [
      t("I do not trust a model I have not measured on the questions this product will actually be asked. A leaderboard is a rumour about someone else's corpus. The number that matters is the one you can explain to a person who will not read the paper and who will still have to live with the mistake."),
    ],
  },
  {
    id: "eval-2",
    type: "heading_2",
    rich: [t("A set small enough to keep honest")],
  },
  {
    id: "eval-3",
    type: "paragraph",
    rich: [
      t("Thirty questions, written by hand, with the expected evidence attached. When the corpus changes, the set changes in the same commit. If the set is too large to reread, it will rot, and a rotten set is worse than none because it offers false comfort."),
    ],
  },
  {
    id: "eval-4",
    type: "table",
    hasColumnHeader: true,
    hasRowHeader: true,
    rows: [
      [[t("Check")], [t("Question it answers")], [t("Failure looks like")]],
      [[t("Recall")], [t("Was the right passage even retrieved?")], [t("A fluent answer from the wrong page.")]],
      [[t("Faithfulness")], [t("Does the sentence follow from the passage?")], [t("A true document, a fabricated detail.")]],
      [[t("Refusal")], [t("Did it decline when the corpus is silent?")], [t("A confident guess wearing a citation.")]],
    ],
  },
  {
    id: "eval-5",
    type: "paragraph",
    rich: [
      t("I keep the three scores separate. Averaging them produces a number that can rise while the product gets worse at the only behaviour a user will notice."),
    ],
  },
  {
    id: "eval-6",
    type: "equation",
    expression: "\\mathrm{precision} = \\frac{TP}{TP + FP}",
  },
  {
    id: "eval-7",
    type: "paragraph",
    rich: [
      t("Precision, on the claims the system chose to make. A refusal is not a false positive. A hedged paragraph that still asserts a fact is. I mark the assertion, not the vibe."),
    ],
  },
  {
    id: "eval-8",
    type: "heading_2",
    rich: [t("Read the misses out loud")],
  },
  {
    id: "eval-9",
    type: "numbered_list_item",
    rich: [t("Take the ten worst traces, not a random sample. The average hides the thing that will be screenshotted.")],
  },
  {
    id: "eval-10",
    type: "numbered_list_item",
    rich: [t("Sort them by whose fault it is: corpus, retrieval, prompt, model. Fix the cheapest class first.")],
  },
  {
    id: "eval-11",
    type: "numbered_list_item",
    rich: [t("Do not “fix” a miss by adding the answer to the prompt. That is how evals learn to pass themselves.")],
  },
  {
    id: "eval-12",
    type: "toggle",
    rich: [t("When I will change the model")],
    children: [
      {
        id: "eval-13",
        type: "paragraph",
        rich: [
          t("After the corpus and the ranker are boring. A better model on a messy corpus writes more persuasive mistakes. I want the unglamorous parts stable enough that a model swap moves the three scores in a direction I can explain. If I cannot explain it, I revert."),
        ],
      },
    ],
  },
  {
    id: "eval-14",
    type: "paragraph",
    rich: [
      t("Measurement is not a gate at the end. It is the thing that lets the rest of the work stay honest: the retrieval policy, the agent's stop condition, the chatbot's contract. Without it, all three are taste. Taste matters. It does not survive contact with a user who needed a different answer."),
    ],
  },
];

export const samplePosts: Post[] = [
  finish({
    id: "sample-retrieval",
    title: "Retrieval is a product decision",
    slug: "retrieval-is-a-product-decision",
    date: "2026-11-18",
    tags: ["RAG", "Product"],
    summary:
      "The model is rarely the part that fails. The corpus, the ranking, and what you refuse to retrieve decide whether a research tool is useful.",
    cover: { kind: "diagram" },
    blocks: retrieval,
  }),
  finish({
    id: "sample-agents",
    title: "Agents that know when to stop",
    slug: "agents-that-know-when-to-stop",
    date: "2026-10-07",
    tags: ["Agents", "Evaluation"],
    summary:
      "An agentic workflow is a loop with a budget. The design that matters is the stop condition, not the catalogue of tools.",
    cover: { kind: "diagram" },
    blocks: agents,
  }),
  finish({
    id: "sample-chatbot",
    title: "The chatbot is a contract",
    slug: "the-chatbot-is-a-contract",
    date: "2026-08-21",
    tags: ["Chatbots", "Design"],
    summary:
      "A chat box promises an answer. The interface has to show what the system actually knows, and what it will not pretend to know.",
    cover: { kind: "diagram" },
    blocks: chatbot,
  }),
  finish({
    id: "sample-eval",
    title: "Measure the model before you trust it",
    slug: "measure-the-model-before-you-trust-it",
    date: "2026-06-04",
    tags: ["Evaluation", "RAG"],
    summary:
      "A small set of questions, three scores you refuse to average, and a habit of reading the worst traces out loud.",
    cover: { kind: "diagram" },
    blocks: evaluation,
  }),
];
