import { ThreadSidebar } from '@/components/chat/ThreadSidebar'

const API_URL = process.env.API_URL ?? 'http://localhost:3001'

type Thread = { id: string; title: string; updatedAt: string }

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  let threads: Thread[] = []
  try {
    const res = await fetch(`${API_URL}/api/threads`, { cache: 'no-store' })
    if (res.ok) threads = await res.json()
  } catch {
    // APIサーバー未起動時は空配列
  }

  return (
    <div className="flex h-full">
      <ThreadSidebar threads={threads} />
      {children}
    </div>
  )
}
