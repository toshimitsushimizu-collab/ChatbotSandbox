import { ChatWindow } from '@/components/chat/ChatWindow'

const API_URL = process.env.API_URL ?? 'http://localhost:3001'

type Message = { id: string; role: 'user' | 'assistant'; content: string }

export default async function ChatPage({
  params,
}: {
  params: Promise<{ threadId: string }>
}) {
  const { threadId } = await params

  let messages: Message[] = []
  try {
    const res = await fetch(`${API_URL}/api/threads/${threadId}/messages`, {
      cache: 'no-store',
    })
    if (res.ok) messages = await res.json()
  } catch {
    // 取得失敗時は空配列
  }

  return <ChatWindow threadId={threadId} initialMessages={messages} />
}
