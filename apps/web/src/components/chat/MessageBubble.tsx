'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { codeToHtml } from 'shiki'
import { useEffect, useState } from 'react'

type Props = {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [html, setHtml] = useState('')

  useEffect(() => {
    codeToHtml(code, {
      lang: lang || 'text',
      theme: 'github-light',
    })
      .then(setHtml)
      .catch(() => setHtml(`<pre class="shiki"><code>${code}</code></pre>`))
  }, [code, lang])

  if (!html) return <pre className="shiki p-4 rounded-lg bg-gray-100 text-sm overflow-x-auto"><code>{code}</code></pre>
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

export function MessageBubble({ role, content, isStreaming }: Props) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
          isUser ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
        }`}
      >
        {isUser ? 'You' : 'AI'}
      </div>

      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-blue-600 text-white rounded-tr-sm'
            : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="prose prose-sm max-w-none prose-pre:p-0 prose-pre:bg-transparent">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ className, children }) {
                  const lang = /language-(\w+)/.exec(className ?? '')?.[1] ?? ''
                  const code = String(children).replace(/\n$/, '')
                  const isBlock = code.includes('\n') || lang
                  if (!isBlock) {
                    return (
                      <code className="px-1 py-0.5 bg-gray-100 rounded text-xs font-mono">
                        {code}
                      </code>
                    )
                  }
                  return <CodeBlock code={code} lang={lang} />
                },
              }}
            >
              {content}
            </ReactMarkdown>
            {isStreaming && (
              <span className="inline-block w-1.5 h-4 bg-gray-400 ml-0.5 animate-pulse rounded-sm" />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
