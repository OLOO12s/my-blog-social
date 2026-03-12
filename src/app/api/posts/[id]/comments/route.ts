import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rate-limit'
import { sanitizeText } from '@/lib/security'

const createCommentSchema = z.object({
  content: z.string().min(1, '评论内容不能为空').max(1000, '评论最多1000字符'),
})

const MAX_PAGE_SIZE = 50
const DEFAULT_PAGE_SIZE = 20

// GET /api/posts/[id]/comments - 获取评论列表
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(searchParams.get('limit') || String(DEFAULT_PAGE_SIZE))))
    const skip = (page - 1) * limit

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { postId: params.id },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              image: true,
              username: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.comment.count({ where: { postId: params.id } }),
    ])

    return NextResponse.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: '获取评论失败' },
      { status: 500 }
    )
  }
}

// POST /api/posts/[id]/comments - 发表评论
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // 限流检查
  const rateLimit = rateLimitMiddleware(req, rateLimitConfigs.comment)
  if (rateLimit) return rateLimit

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    const post = await prisma.post.findUnique({
      where: { id: params.id },
    })

    if (!post) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      )
    }

    // 不能评论未发布的文章
    if (!post.published) {
      return NextResponse.json(
        { error: '无法评论该文章' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const validatedData = createCommentSchema.parse(body)

    // 清理评论内容（纯文本，只允许简单格式）
    const sanitizedContent = sanitizeText(validatedData.content)

    const comment = await prisma.comment.create({
      data: {
        content: sanitizedContent,
        authorId: session.user.id,
        postId: params.id,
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
      },
    })

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '数据验证失败', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: '发表评论失败' },
      { status: 500 }
    )
  }
}
