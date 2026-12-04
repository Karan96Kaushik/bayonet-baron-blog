import { getSingletonHighlighter, type BundledLanguage } from "shiki";
import { escapeHtml } from "./text";

const highlighterPromise = getSingletonHighlighter({
  themes: ["rose-pine-dawn", "rose-pine"],
  langs: ["typescript", "javascript", "tsx", "python", "bash", "json"],
});

const LANGUAGE_ALIASES: Record<string, BundledLanguage> = {
  shell: "bash",
  sh: "bash",
  zsh: "bash",
  "c++": "cpp",
  "c#": "csharp",
  "f#": "fsharp",
  js: "javascript",
  ts: "typescript",
  py: "python",
  yml: "yaml",
  md: "markdown",
};

const PLAIN = new Set(["", "text", "txt", "plain", "plaintext", "plain text"]);
const memory = new Map<string, string>();

function plainPre(code: string): string {
  return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
}

function asLanguage(language: string): BundledLanguage | null {
  const key = language.trim().toLowerCase();
  if (PLAIN.has(key)) return null;
  return LANGUAGE_ALIASES[key] ?? (key as BundledLanguage);
}

export async function highlight(code: string, language: string): Promise<string> {
  const lang = asLanguage(language);
  if (!lang) return plainPre(code);

  const cacheKey = `${lang}\u0000${code}`;
  const cached = memory.get(cacheKey);
  if (cached) return cached;

  const highlighter = await highlighterPromise;
  try {
    if (!highlighter.getLoadedLanguages().includes(lang)) {
      await highlighter.loadLanguage(lang);
    }
  } catch {
    return plainPre(code);
  }

  const html = highlighter.codeToHtml(code, {
    lang,
    themes: {
      light: "rose-pine-dawn",
      dark: "rose-pine",
    },
  });
  memory.set(cacheKey, html);
  return html;
}
