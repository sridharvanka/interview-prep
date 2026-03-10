'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn('prose prose-sm prose-gray max-w-none', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="text-base font-semibold text-gray-900 mt-5 mb-2 pb-1 border-b">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold text-gray-800 mt-4 mb-1.5">{children}</h3>
          ),
          p: ({ children }) => (
            <p className="text-sm text-gray-700 leading-relaxed mb-2">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="text-sm text-gray-700 space-y-1 mb-3 ml-4 list-disc">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="text-sm text-gray-700 space-y-1 mb-3 ml-4 list-decimal">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
          code: ({ children, className }) => {
            const isBlock = className?.includes('language-');
            if (isBlock) {
              return (
                <code className="block bg-gray-900 text-gray-100 rounded-md p-3 text-xs font-mono overflow-x-auto my-3">
                  {children}
                </code>
              );
            }
            return (
              <code className="bg-gray-100 text-gray-800 rounded px-1 py-0.5 text-xs font-mono">
                {children}
              </code>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-blue-200 pl-3 text-sm text-gray-600 italic my-2">
              {children}
            </blockquote>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
