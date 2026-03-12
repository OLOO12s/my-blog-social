import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { sanitizeHtml } from '@/lib/security'

const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).max(50000).optional(),
  published: z.boolean().optional(),
  coverImage: z.string().url().optional().or(z.literal('')).nullable(),
  tags: z.array(z.string().min(1).max(30)).max(10).optional(),
})

// GET /api/posts/[id] - 获取单篇文章
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    const post = await prisma.post.findUnique({
      where: { id: params.id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            username: true,
            bio: true,
            _count: {
              select: {
                followers: true,
                following: true,
              },
            },
          },
        },
        tags: true,
        comments: {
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
        },
        likes: {
          select: {
            userId: true,
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    })

    if (!post) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      )
    }

    // 检查权限：草稿只有自己能看
    if (!post.published) {
      if (!session?.user?.id || post.authorId !== session.user.id) {
        return NextResponse.json(
          { error: '文章不存在或无权访问' },
          { status: 404 }
        )
      }
    }

    return NextResponse.json(post)
  } catch (error) {
    return NextResponse.json(
      { error: '获取文章失败' },
      { status: 500 }
    )
  }
}

// PATCH /api/posts/[id] - 更新文章
export async function PATCH(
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

    const existingPost = await prisma.post.findUnique({
      where: { id: params.id },
      include: { tags: true },  // 包含现有标签
    })

    if (!existingPost) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      )
    }

    if (existingPost.authorId !== session.user.id) {
      return NextResponse.json(
        { error: '无权编辑此文章' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const validatedData = updatePostSchema.parse(body)

    // 准备更新数据
    const updateData: any = {}
    
    if (validatedData.title !== undefined) {
      updateData.title = validatedData.title.trim()
    }
    if (validatedData.content !== undefined) {
      updateData.content = sanitizeHtml(validatedData.content)
    }
    if (validatedData.published !== undefined) {
      updateData.published = validatedData.published
    }
    if (validatedData.coverImage !== undefined) {
      updateData.coverImage = validatedData.coverImage || null
    }

    // 修复标签更新逻辑
    if (validatedData.tags !== undefined) {
      // 获取现有的标签名
      const currentTagNames = existingPost.tags.map(t => t.name)
      const newTagNames = validatedData.tags.map(t => t.toLowerCase().trim())
      
      // 找出需要断开和连接的标签
      const tagsToDisconnect = currentTagNames.filter(name => !newTagNames.includes(name))
      const tagsToConnect = newTagNames.filter(name => !currentTagNames.includes(name))
      
      updateData.tags = {
        // 只断开不再需要的标签
        disconnect: tagsToDisconnect.map(name => ({ name })),
        // 连接或创建新标签
        connectOrCreate: tagsToConnect.map((tag) => ({
          where: { name: tag },
          create: { name: tag },
        })),
      }
    }

    const post = await prisma.post.update({
      where: { id: params.id },
      data: updateData,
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

    return NextResponse.json(post)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '数据验证失败', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: '更新文章失败' },
      { status: 500 }
    )
  }
}

// DELETE /api/posts/[id] - 删除文章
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

    const existingPost = await prisma.post.findUnique({
      where: { id: params.id },
    })

    if (!existingPost) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      )
    }

    if (existingPost.authorId !== session.user.id) {
      return NextResponse.json(
        { error: '无权删除此文章' },
        { status: 403 }
      )
    }

    await prisma.post.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: '删除文章失败' },
      { status: 500 }
    )
  }
}
