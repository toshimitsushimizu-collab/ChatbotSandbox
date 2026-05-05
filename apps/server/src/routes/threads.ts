import { Hono } from 'hono'
import { prisma } from '@repo/db'

export const threads = new Hono()

threads.get('/', async (c) => {
  const all = await prisma.thread.findMany({
    orderBy: { updatedAt: 'desc' },
    select: { id: true, title: true, createdAt: true, updatedAt: true },
  })
  return c.json(all)
})

threads.post('/', async (c) => {
  const thread = await prisma.thread.create({
    data: { title: '新しいチャット' },
  })
  return c.json(thread, 201)
})

threads.patch('/:id', async (c) => {
  const { id } = c.req.param()
  const { title } = await c.req.json<{ title: string }>()
  const thread = await prisma.thread.update({
    where: { id },
    data: { title },
  })
  return c.json(thread)
})

threads.delete('/:id', async (c) => {
  const { id } = c.req.param()
  await prisma.thread.delete({ where: { id } })
  return c.json({ success: true })
})
