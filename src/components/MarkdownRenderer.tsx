import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import java from 'highlight.js/lib/languages/java';
import sql from 'highlight.js/lib/languages/sql';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import { Check, Copy, Terminal } from 'lucide-react';

hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('c++', cpp);
hljs.registerLanguage('java', java);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('shell', bash);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);

interface HljsNode {
  scope?: string;
  children?: (string | HljsNode)[];
}

const renderHljsAst = (node: string | HljsNode, keyPrefix: string): React.ReactNode => {
  if (typeof node === 'string') return node;
  const kids = Array.isArray(node.children)
    ? node.children.map((child, idx) => renderHljsAst(child, `${keyPrefix}-${idx}`))
    : null;
  if (!node.scope) return <React.Fragment key={keyPrefix}>{kids}</React.Fragment>;
  const scopeClass = node.scope
    .split('.')
    .map((s) => `hljs-${s}`)
    .join(' ');
  return (
    <span key={keyPrefix} className={scopeClass}>
      {kids}
    </span>
  );
};

const isSafeExternalUrl = (rawUrl?: string): string | null => {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

const FencedCodeBlock: React.FC<{ code: string; language: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  let highlightedNodes: React.ReactNode = code;
  const cleanLang = language.toLowerCase().trim();
  if (cleanLang && hljs.getLanguage(cleanLang)) {
    try {
      const result = hljs.highlight(code, { language: cleanLang, ignoreIllegals: true }) as unknown as {
        _emitter?: { rootNode?: HljsNode };
      };
      if (result?._emitter?.rootNode) {
        highlightedNodes = renderHljsAst(result._emitter.rootNode, 'hl');
      }
    } catch {
      highlightedNodes = code;
    }
  }

  return (
    <div className="my-2.5 w-full max-w-full overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-mono font-bold uppercase tracking-wider text-slate-300">
          <Terminal className="h-3 w-3 text-indigo-400" />
          {cleanLang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-200 transition hover:bg-slate-700"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100">
        <code>{highlightedNodes}</code>
      </pre>
    </div>
  );
};

interface MarkdownRendererProps {
  content: string;
  className?: string;
  compact?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = '',
  compact = false
}) => {
  if (!content) return null;

  const spacing = compact ? 'space-y-1.5 text-xs' : 'space-y-2.5 text-xs sm:text-sm';

  return (
    <div className={`min-w-0 max-w-full break-words leading-relaxed ${spacing} ${className}`}>
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => isSafeExternalUrl(url) || ''}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-3 mb-1.5 text-base font-black tracking-tight text-slate-900 first:mt-0 dark:text-white sm:text-lg">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-3 mb-1.5 text-sm font-extrabold tracking-tight text-slate-900 first:mt-0 dark:text-white sm:text-base">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-2.5 mb-1 text-xs font-extrabold uppercase tracking-wide text-indigo-700 first:mt-0 dark:text-indigo-300 sm:text-sm">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-2 mb-1 text-xs font-bold text-slate-800 first:mt-0 dark:text-slate-200">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="leading-relaxed last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-bold text-slate-950 dark:text-white">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => (
            <ul className="my-1.5 list-disc space-y-1 pl-5 marker:text-indigo-500 dark:marker:text-indigo-400">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-1.5 list-decimal space-y-1 pl-5 marker:font-bold marker:text-indigo-600 dark:marker:text-indigo-400">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-2 rounded-r-xl border-l-4 border-indigo-500 bg-indigo-50/70 px-3.5 py-2 text-slate-700 dark:border-indigo-400 dark:bg-indigo-950/35 dark:text-slate-200">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-3 border-slate-200 dark:border-slate-700/80" />,
          a: ({ href, children }) => {
            const safeHref = isSafeExternalUrl(href);
            if (!safeHref) {
              return <span className="underline decoration-dotted opacity-80">{children}</span>;
            }
            const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
            return (
              <a
                href={safeHref}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="font-semibold text-indigo-600 underline decoration-indigo-400/60 underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                {children}
              </a>
            );
          },
          pre: ({ children }) => {
            const childElement = React.isValidElement<{ className?: string; children?: React.ReactNode }>(children)
              ? children
              : null;
            const rawClass = childElement?.props?.className || '';
            const match = /language-([\w+-]+)/i.exec(rawClass);
            const rawCode = childElement?.props?.children;
            const codeText = Array.isArray(rawCode) ? rawCode.join('') : String(rawCode ?? '');
            return <FencedCodeBlock code={codeText.replace(/\n$/, '')} language={match?.[1] || ''} />;
          },
          code: ({ className: codeClass, children }) => {
            const text = Array.isArray(children) ? children.join('') : String(children ?? '');
            if (codeClass?.includes('language-') || text.includes('\n')) {
              const langMatch = /language-([\w+-]+)/i.exec(codeClass || '');
              return <FencedCodeBlock code={text.replace(/\n$/, '')} language={langMatch?.[1] || ''} />;
            }
            return (
              <code className="rounded-md border border-slate-200/80 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300">
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="my-2.5 w-full max-w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full min-w-[360px] border-collapse text-left text-xs">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              {children}
            </tbody>
          ),
          tr: ({ children }) => <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">{children}</tr>,
          th: ({ children }) => <th className="px-3 py-2 font-bold">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 align-top text-slate-700 dark:text-slate-300">{children}</td>
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
