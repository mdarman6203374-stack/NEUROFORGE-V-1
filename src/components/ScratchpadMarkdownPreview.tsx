import React, { useEffect, useRef, useState } from 'react';
import katex from 'katex';
import { Check, Copy } from 'lucide-react';

interface ScratchpadMarkdownPreviewProps {
  content: string;
  onToggleChecklistLine?: (lineIndex: number) => void;
}

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
}

const MathFormula: React.FC<MathFormulaProps> = ({ latex, displayMode = false }) => {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      katex.render(latex.trim(), el, {
        displayMode,
        throwOnError: false,
        errorColor: '#f43f5e',
        trust: false,
        strict: false
      });
    } catch {
      el.textContent = displayMode ? `$$${latex}$$` : `$${latex}$`;
    }
  }, [latex, displayMode]);

  if (displayMode) {
    return (
      <span
        ref={containerRef}
        className="block my-2.5 px-3 py-2 rounded-lg bg-slate-100/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 overflow-x-auto text-center text-slate-900 dark:text-slate-100"
      />
    );
  }

  return (
    <span
      ref={containerRef}
      className="inline-block align-middle mx-0.5 text-slate-900 dark:text-slate-100"
    />
  );
};

const CODE_KEYWORDS = new Set([
  'import',
  'from',
  'as',
  'def',
  'class',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'try',
  'except',
  'finally',
  'with',
  'yield',
  'async',
  'await',
  'const',
  'let',
  'var',
  'function',
  'export',
  'type',
  'interface',
  'SELECT',
  'FROM',
  'WHERE',
  'GROUP',
  'BY',
  'ORDER',
  'WITH',
  'AS',
  'OVER',
  'PARTITION',
  'JOIN',
  'ON',
  'AND',
  'OR',
  'DESC',
  'ASC',
  'True',
  'False',
  'None',
  'true',
  'false',
  'null'
]);

const highlightCodeLine = (line: string): React.ReactNode => {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#') || trimmed.startsWith('--') || trimmed.startsWith('//')) {
    return <span className="text-slate-400 italic">{line}</span>;
  }

  const tokenRegex = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith('`')
    ) {
      nodes.push(
        <span key={keyIdx++} className="text-emerald-300">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      nodes.push(
        <span key={keyIdx++} className="text-amber-300">
          {token}
        </span>
      );
    } else if (CODE_KEYWORDS.has(token) || CODE_KEYWORDS.has(token.toUpperCase())) {
      nodes.push(
        <span key={keyIdx++} className="text-indigo-300 font-semibold">
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : ' ';
};

const CodeFenceBlock: React.FC<{ languageTag: string; code: string }> = ({
  languageTag,
  code
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {}
  };

  const codeLines = code.split('\n');

  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 shadow-xs">
      <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="uppercase tracking-wider">{languageTag || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 text-[11px] font-mono leading-relaxed overflow-x-auto">
        <code>
          {codeLines.map((ln, idx) => (
            <div key={idx}>{highlightCodeLine(ln)}</div>
          ))}
        </code>
      </pre>
    </div>
  );
};

const isSafeHref = (rawUrl: string): boolean => {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const renderInlineFormatting = (text: string): React.ReactNode[] => {
  // Match display/inline LaTeX ($$...$$, \[...\], \(...\), $...$), inline code (`...`), links [label](url), bold (**...**), italic (*...*), strikethrough (~~...~~)
  const inlineRegex =
    /(\$\$[^$\n]+?\$\$|\\\[.+?\\\]|\\\(.+?\\\)|\$(?!\s)[^$\n]+?(?<!\s)\$|`[^`\n]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*\n]+\*\*|~~[^~\n]+~~|\*[^*\n]+\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = inlineRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }

    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      parts.push(<MathFormula key={`m-${keyCounter++}`} latex={token.slice(2, -2)} displayMode />);
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      parts.push(<MathFormula key={`m-${keyCounter++}`} latex={token.slice(2, -2)} displayMode />);
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      parts.push(<MathFormula key={`m-${keyCounter++}`} latex={token.slice(2, -2)} />);
    } else if (token.startsWith('$') && token.endsWith('$')) {
      parts.push(<MathFormula key={`m-${keyCounter++}`} latex={token.slice(1, -1)} />);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyCounter++}`}
          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        parts.push(
          <a
            key={`a-${keyCounter++}`}
            href={linkMatch[2].trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 dark:text-indigo-400 underline hover:no-underline"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyCounter++}`} className="font-bold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      parts.push(
        <del key={`s-${keyCounter++}`} className="line-through text-slate-400">
          {token.slice(2, -2)}
        </del>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyCounter++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      parts.push(token);
    }

    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts;
};

const parseTableRow = (line: string): string[] => {
  const cleaned = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return cleaned.split('|').map((cell) => cell.trim());
};

const isTableSeparator = (line: string): boolean => {
  const trimmed = line.trim();
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(trimmed) ||
    /^\|(\s*:?-{3,}:?\s*\|)+$/.test(trimmed);
};

export const ScratchpadMarkdownPreview: React.FC<ScratchpadMarkdownPreviewProps> = ({
  content,
  onToggleChecklistLine
}) => {
  if (!content.trim()) {
    return (
      <div className="h-full flex items-center justify-center text-center p-6 text-xs text-slate-400 dark:text-slate-500">
        Nothing to preview yet. Switch to Write mode or insert a starter template!
      </div>
    );
  }

  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block ```
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing ```
      blocks.push(<CodeFenceBlock key={`code-${i}`} languageTag={lang} code={codeLines.join('\n')} />);
      continue;
    }

    // Display math block $$ ... $$ or \[ ... \]
    if (trimmed.startsWith('$$') || trimmed.startsWith('\\[')) {
      const closeDelim = trimmed.startsWith('$$') ? '$$' : '\\]';
      if (trimmed.length > 4 && trimmed.endsWith(closeDelim)) {
        blocks.push(
          <MathFormula key={`math-${i}`} latex={trimmed.slice(2, -2)} displayMode />
        );
        i++;
        continue;
      }
      const mathLines: string[] = [trimmed.slice(2)];
      i++;
      while (i < lines.length && !lines[i].trim().endsWith(closeDelim)) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        const last = lines[i].trim();
        mathLines.push(last.slice(0, -2));
        i++;
      }
      blocks.push(<MathFormula key={`math-${i}`} latex={mathLines.join('\n')} displayMode />);
      continue;
    }

    // Standalone LaTeX math environments: \begin{equation|align|align*|gather|gather*|multline} ... \end{...}
    const envStartMatch = trimmed.match(/^\\begin\{(equation\*?|align\*?|gather\*?|multline\*?)\}/);
    if (envStartMatch) {
      const envName = envStartMatch[1];
      const endTag = `\\end{${envName}}`;
      if (trimmed.endsWith(endTag)) {
        blocks.push(<MathFormula key={`math-env-${i}`} latex={trimmed} displayMode />);
        i++;
        continue;
      }
      const envLines: string[] = [line];
      i++;
      while (i < lines.length && !lines[i].includes(endTag)) {
        envLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        envLines.push(lines[i]);
        i++;
      }
      blocks.push(<MathFormula key={`math-env-${i}`} latex={envLines.join('\n')} displayMode />);
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableRow(line);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-2.5 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
        >
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
              <tr>
                {headers.map((h, hIdx) => (
                  <th
                    key={hIdx}
                    className="px-3 py-2 font-bold border-b border-slate-200 dark:border-slate-800"
                  >
                    {renderInlineFormatting(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950/60">
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2 text-slate-700 dark:text-slate-300 align-top"
                    >
                      {renderInlineFormatting(row[cIdx] || '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClass =
        level === 1
          ? 'text-base font-extrabold text-slate-900 dark:text-white mt-2 mb-1.5 pb-1 border-b border-slate-200 dark:border-slate-800'
          : level === 2
          ? 'text-sm font-bold text-slate-900 dark:text-white mt-3 mb-1'
          : 'text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 mt-2.5 mb-1';
      blocks.push(
        <div key={`h-${i}`} className={headingClass}>
          {renderInlineFormatting(text)}
        </div>
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-3 border-slate-200 dark:border-slate-800" />);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-2 pl-3 pr-2 py-1.5 border-l-2 border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-r-lg text-xs text-slate-700 dark:text-slate-300 space-y-1"
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx}>{renderInlineFormatting(ql)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Checklists & Bullet Lists
    if (/^[-*]\s+/.test(trimmed)) {
      const items: Array<{ lineIdx: number; isTask: boolean; checked: boolean; text: string }> = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const raw = lines[i].trim();
        const taskMatch = raw.match(/^[-*]\s+\[([ xX])\]\s*(.*)$/);
        if (taskMatch) {
          items.push({
            lineIdx: i,
            isTask: true,
            checked: taskMatch[1].toLowerCase() === 'x',
            text: taskMatch[2]
          });
        } else {
          items.push({
            lineIdx: i,
            isTask: false,
            checked: false,
            text: raw.replace(/^[-*]\s+/, '')
          });
        }
        i++;
      }

      blocks.push(
        <ul key={`ul-${i}`} className="my-1.5 space-y-1.5">
          {items.map((item) =>
            item.isTask ? (
              <li key={item.lineIdx} className="flex items-start gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onToggleChecklistLine?.(item.lineIdx)}
                  aria-label={item.checked ? 'Mark checklist item incomplete' : 'Mark checklist item complete'}
                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    item.checked
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                  }`}
                >
                  {item.checked && <Check className="w-3 h-3" />}
                </button>
                <span
                  className={
                    item.checked
                      ? 'line-through text-slate-400 dark:text-slate-500'
                      : 'text-slate-800 dark:text-slate-200'
                  }
                >
                  {renderInlineFormatting(item.text)}
                </span>
              </li>
            ) : (
              <li
                key={item.lineIdx}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span>{renderInlineFormatting(item.text)}</span>
              </li>
            )
          )}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const numItems: Array<{ num: string; text: string; key: number }> = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const m = lines[i].trim().match(/^(\d+)\.\s+(.*)$/);
        if (m) {
          numItems.push({ num: m[1], text: m[2], key: i });
        }
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
          {numItems.map((ni) => (
            <li key={ni.key} className="flex items-start gap-2">
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                {ni.num}.
              </span>
              <span>{renderInlineFormatting(ni.text)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard paragraph
    blocks.push(
      <p key={`p-${i}`} className="my-1.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
        {renderInlineFormatting(line)}
      </p>
    );
    i++;
  }

  return (
    <div className="flex-1 overflow-y-auto p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1">
      {blocks}
    </div>
  );
};
