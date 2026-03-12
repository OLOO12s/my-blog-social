import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rate-limit'
import { sanitizeHtml } from '@/lib/security'

const createPostSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题最多200字符'),
  content: z.string().min(1, '内容不能为空').max(50000, '内容最多50000字符'),
  published: z.boolean().default(true),
  coverImage: z.string().url('封面图片URL格式不正确').optional().or(z.literal('')),
  tags: z.array(z.string().min(1).max(30)).max(10, '最多10个标签').optional(),
})

const MAX_PAGE_SIZE = 50
const DEFAULT_PAGE_SIZE = 10

// GET /api/posts - 获取文章列表
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(searchParams.get('limit') || String(DEFAULT_PAGE_SIZE))))
    const userId = searchParams.get('userId')
    const tag = searchParams.get('tag')
    const search = searchParams.get('search')

    const skip = (page - 1) * limit

    const where: any = { published: true }

    if (userId) {
      // 验证 userId 格式
      if (!/^[a-zA-Z0-9_-]+$/.test(userId)) {
        return NextResponse.json(
          { error: '无效的用户ID' },
          { status: 400 }
        )
      }
      where.authorId = userId
    }

    if (tag) {
      // 验证标签格式
      if (!/^[\u4e00-\u9fa5a-zA-Z0-9_-]+$/.test(tag)) {
        return NextResponse.json(
          { error: '无效的标签格式' },
          { status: 400 }
        )
      }
      where.tags = { some: { name: tag } }
    }

    if (search) {
      // 限制搜索长度并转义
      const sanitizedSearch = search.slice(0, 100).replace(/[<>]/g, '')
      where.OR = [
        { title: { contains: sanitizedSearch } },
        { content: { contains: sanitizedSearch } },
      ]
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              image: true,
              username: true,
            },
          },
          tags: true,
          _count: {
            select: {
              comments: true,
              likes: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.post.count({ where }),
    ])

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: '获取文章列表失败' },
      { status: 500 }
    )
  }
}

// POST /api/posts - 创建文章
export async function POST(req: NextRequest) {
  // 限流检查
  const rateLimit = rateLimitMiddleware(req, rateLimitConfigs.createPost)
  if (rateLimit) return rateLimit

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const validatedData = createPostSchema.parse(body)

    // 清理内容中的危险 HTML
    const sanitizedContent = sanitizeHtml(validatedData.content)

    const post = await prisma.post.create({
      data: {
        title: validatedData.title.trim(),
        content: sanitizedContent,
        published: validatedData.published,
        coverImage: validatedData.coverImage || null,
        authorId: session.user.id,
        tags: validatedData.tags?.length
          ? {
              connectOrCreate: validatedData.tags.map((tag) => ({
                where: { name: tag.toLowerCase().trim() },
                create: { name: tag.toLowerCase().trim() },
              })),
            }
          : undefined,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            username: true,
          },
        },
        tags: true,
      },
    })

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '数据验证失败', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: '创建文章失败' },
      { status: 500 }
    )
  }
}
