import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rate-limit'

// POST /api/posts/[id]/like - 点赞
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // 限流检查
  const rateLimit = rateLimitMiddleware(req, rateLimitConfigs.like)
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

    // 不能点赞未发布的文章
    if (!post.published) {
      return NextResponse.json(
        { error: '无法点赞该文章' },
        { status: 403 }
      )
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: params.id,
        },
      },
    })

    if (existingLike) {
      return NextResponse.json(
        { error: '已经点赞过了' },
        { status: 400 }
      )
    }

    await prisma.like.create({
      data: {
        userId: session.user.id,
        postId: params.id,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: '点赞失败' },
      { status: 500 }
    )
  }
}

// DELETE /api/posts/[id]/like - 取消点赞
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    await prisma.like.deleteMany({
      where: {
        userId: session.user.id,
        postId: params.id,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: '取消点赞失败' },
      { status: 500 }
    )
  }
}
