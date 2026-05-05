import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import Anthropic from '@anthropic-ai/sdk'
import { prisma } from '@repo/db'

export const messages = new Hono()

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `あなたはAI駆動開発の実践を学ぶエンジニア未経験者のための学習アシスタントです。
Next.js、TypeScript、Hono、Prisma、MongoDB、Mastra、Claude APIなどの技術について、
わかりやすく丁寧に解説してください。コード例を積極的に活用し、
実際に手を動かして学べるよう具体的なアドバイスをしてください。`

messages.get('/:id/messages', async (c) => {
  const { id } = c.req.param()
  const msgs = await prisma.message.findMany({
    where: { threadId: id },
    orderBy: { createdAt: 'asc' },
  })
  return c.json(msgs)
})

messages.post('/:id/messages', async (c) => {
  const { id: threadId } = c.req.param()
  const { content } = await c.req.json<{ content: string }>()

  await prisma.message.create({
    data: { threadId, role: 'user', content },
  })

  const history = await prisma.message.findMany({
    where: { threadId },
    orderBy: { createdAt: 'asc' },
    select: { role: true, content: true },
  })

  const assistantMessage = await prisma.message.create({
    data: { threadId, role: 'assistant', content: '' },
  })

  return streamSSE(c, async (stream) => {
    let fullContent = ''

    const claudeStream = anthropic.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 8096,
      system: SYSTEM_PROMPT,
      messages: history.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    for await (const chunk of claudeStream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        fullContent += chunk.delta.text
        await stream.writeSSE({ data: chunk.delta.text, event: 'delta' })
      }
    }

    await prisma.message.update({
      where: { id: assistantMessage.id },
      data: { content: fullContent },
    })

    const isFirstMessage = history.length === 1
    if (isFirstMessage) {
      const titleStream = anthropic.messages.stream({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 30,
        messages: [
          {
            role: 'user',
            content: `次の会話の内容を15文字以内の日本語タイトルにしてください。タイトルのみ出力してください。\n\n${content}`,
          },
        ],
      })
      const titleMsg = await titleStream.finalMessage()
      const title =
        titleMsg.content[0].type === 'text'
          ? titleMsg.content[0].text.trim()
          : '新しいチャット'
      await prisma.thread.update({ where: { id: threadId }, data: { title } })
      await stream.writeSSE({ data: title, event: 'title' })
    }

    await stream.writeSSE({ data: '', event: 'done' })
  })
})
