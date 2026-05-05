'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'

type Thread = { id: string; title: string; updatedAt: string }

export function ThreadSidebar({ threads }: { threads: Thread[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const editInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId) editInputRef.current?.focus()
  }, [editingId])

  async function createThread() {
    setCreating(true)
    try {
      const res = await fetch('/api/threads', { method: 'POST' })
      const thread: Thread = await res.json()
      router.push(`/chat/${thread.id}`)
      router.refresh()
    } finally {
      setCreating(false)
    }
  }

  function startEdit(e: React.MouseEvent, thread: Thread) {
    e.stopPropagation()
    setEditingId(thread.id)
    setEditTitle(thread.title)
    setConfirmDeleteId(null)
  }

  async function saveEdit(id: string) {
    const trimmed = editTitle.trim()
    if (trimmed) {
      await fetch(`/api/threads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed }),
      })
      router.refresh()
    }
    setEditingId(null)
  }

  function handleEditKeyDown(e: React.KeyboardEvent, id: string) {
    if (e.key === 'Enter') saveEdit(id)
    if (e.key === 'Escape') setEditingId(null)
  }

  async function deleteThread(id: string) {
    await fetch(`/api/threads/${id}`, { method: 'DELETE' })
    setConfirmDeleteId(null)
    if (pathname === `/chat/${id}`) router.push('/')
    router.refresh()
  }

  return (
    <aside className="flex flex-col w-60 shrink-0 bg-white border-r border-gray-200 h-full">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-sm font-semibold text-gray-700 mb-3">AI学習アシスタント</h1>
        <button
          onClick={createThread}
          disabled={creating}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          新しいチャット
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {threads.map((thread) => {
          const isActive = pathname === `/chat/${thread.id}`
          const isEditing = editingId === thread.id
          const isConfirming = confirmDeleteId === thread.id

          return (
            <div key={thread.id}>
              {isConfirming && (
                <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  <span className="flex-1 truncate">削除しますか？</span>
                  <button onClick={() => deleteThread(thread.id)} className="px-1.5 py-0.5 bg-red-600 text-white rounded hover:bg-red-700">削除</button>
                  <button onClick={() => setConfirmDeleteId(null)} className="px-1.5 py-0.5 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">キャンセル</button>
                </div>
              )}
              {!isConfirming && (
                <div
                  onClick={() => !isEditing && router.push(`/chat/${thread.id}`)}
                  className={`group flex items-center gap-1 px-2 py-2 rounded-lg cursor-pointer text-sm transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {isEditing ? (
                    <input
                      ref={editInputRef}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => saveEdit(thread.id)}
                      onKeyDown={(e) => handleEditKeyDown(e, thread.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 min-w-0 bg-white border border-blue-400 rounded px-1.5 py-0.5 text-sm text-gray-800 outline-none"
                    />
                  ) : (
                    <span className="flex-1 truncate">{thread.title}</span>
                  )}
                  {!isEditing && (
                    <span className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button onClick={(e) => startEdit(e, thread)} className="p-0.5 rounded text-gray-400 hover:text-blue-500" title="タイトルを編集">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(thread.id) }} className="p-0.5 rounded text-gray-400 hover:text-red-500" title="削除">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
        {threads.length === 0 && (
          <p className="text-xs text-gray-400 px-3 py-2">チャットがありません</p>
        )}
      </nav>
    </aside>
  )
}
