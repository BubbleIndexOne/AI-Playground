/**
 * @fileoverview Pure utility parser for compiling GitHub-Flavored Markdown
 * with full KaTeX LaTeX mathematical formula rendering.
 * Isolated here so that React .tsx view components remain purely declarative.
 */

import katex from 'katex';
import { marked } from 'marked';

/**
 * Compiles a markdown string with KaTeX LaTeX math support.
 * Protects inline code spans, processes display ($$...$$) and inline ($...$) math,
 * and restores placeholders in the generated HTML.
 */
export function compileMarkdownAndMath(content: string): string {
  if (!content) return '';

  const mathPlaceholders: { [key: string]: string } = {};
  let counter = 0;

  // 1. Protect inline code spans so math symbols inside backticks are never processed
  const codePlaceholders: { [key: string]: string } = {};
  let text = content.replace(/(`[^`]+`)/g, (match) => {
    const key = `%%CODE_INLINE_${counter++}%%`;
    codePlaceholders[key] = match;
    return key;
  });

  // 2. Extract Display Math: $$...$$ or \[...\]
  text = text.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\])/g, (match) => {
    const rawTex = match.startsWith('$$')
      ? match.slice(2, -2).trim()
      : match.slice(2, -2).trim();
    const key = `%%DISPLAY_MATH_${counter++}%%`;
    try {
      const rendered = katex.renderToString(rawTex, {
        displayMode: true,
        throwOnError: false,
      });
      mathPlaceholders[key] = `<div class="katex-display-block my-3 overflow-x-auto text-center font-serif text-[15px] py-1">${rendered}</div>`;
    } catch {
      mathPlaceholders[key] = `<code class="font-mono text-[12px] bg-raised px-1 py-0.5 rounded">${match}</code>`;
    }
    return `\n\n${key}\n\n`;
  });

  // 3. Extract Inline Math: $...$ or \(...\)
  // Ensures we don't match currency like $100 or $42.50 or escaped \$
  text = text.replace(
    /((?<!\\)\$([^\s\$](?:[^\$]*?[^\s\$])?)\$(?!\d)|\\\(([\s\S]*?)\\\))/g,
    (match, _, p1, p2) => {
      const rawTex = (p1 ?? p2 ?? '').trim();
      if (!rawTex) return match;
      const key = `%%INLINE_MATH_${counter++}%%`;
      try {
        const rendered = katex.renderToString(rawTex, {
          displayMode: false,
          throwOnError: false,
        });
        mathPlaceholders[key] = `<span class="katex-inline-formula font-serif px-0.5">${rendered}</span>`;
      } catch {
        mathPlaceholders[key] = `<code class="font-mono text-[12px] bg-raised px-1 py-0.5 rounded">${match}</code>`;
      }
      return key;
    }
  );

  // 4. Restore inline code spans
  for (const [key, code] of Object.entries(codePlaceholders)) {
    text = text.replace(key, code);
  }

  // 5. Run GFM marked compilation
  const html = marked.parse(text, { gfm: true, breaks: true }) as string;

  // 6. Restore math placeholders
  let finalHtml = html;
  for (const [key, renderedMath] of Object.entries(mathPlaceholders)) {
    finalHtml = finalHtml.replace(`<p>${key}</p>`, renderedMath);
    finalHtml = finalHtml.replaceAll(key, renderedMath);
  }

  return finalHtml;
}
