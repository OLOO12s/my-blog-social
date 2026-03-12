import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rate-limit'

// POST /api/users/[id]/follow - 关注用户
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // 限流检查
  const rateLimit = rateLimitMiddleware(req, rateLimitConfigs.follow)
  if (rateLimit) return rateLimit

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    if (session.user.id === params.id) {
      return NextResponse.json(
        { error: '不能关注自己' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }

    await prisma.follow.create({
      data: {
        followerId: session.user.id,
        followingId: params.id,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: '已经关注过了' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: '关注失败' },
      { status: 500 }
    )
  }
}

// DELETE /api/users/[id]/follow - 取消关注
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

    // 先检查是否确实关注了该用户
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: params.id,
        },
      },
    })

    if (!existingFollow) {
      return NextResponse.json(
        { error: '未关注该用户' },
        { status: 400 }
      )
    }

    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: params.id,
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: '取消关注失败' },
      { status: 500 }
    )
  }
}
