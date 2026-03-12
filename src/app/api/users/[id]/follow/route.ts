import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/users/[id]/follow - 关注用户
export async function POST(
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
    console.error('Failed to follow user:', error)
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

    await prisma.follow.deleteMany({
      where: {
        followerId: session.user.id,
        followingId: params.id,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to unfollow user:', error)
    return NextResponse.json(
      { error: '取消关注失败' },
      { status: 500 }
    )
  }
}
