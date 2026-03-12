'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  return (
    <div className={`markdown-content prose prose-slate max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // 自定义链接渲染，添加安全属性
          a: ({ node, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-primary-600 hover:underline"
            />
          ),
          // 自定义图片渲染
          img: ({ node, ...props }) => (
            <img
              {...props}
              className="rounded-lg max-w-full h-auto"
              loading="lazy"
            />
          ),
          // 自定义代码块
          pre: ({ node, ...props }) => (
            <pre
              {...props}
              className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto"
            />
          ),
          code: ({ node, inline, ...props }: any) =>
            inline ? (
              <code
                {...props}
                className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-red-600"
              />
            ) : (
              <code {...props} className="text-sm font-mono" />
            ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
