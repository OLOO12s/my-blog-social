import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { rateLimitMiddleware, rateLimitConfigs } from '@/lib/rate-limit'
import { normalizeEmail, normalizeUsername, checkPasswordStrength } from '@/lib/security'

const registerSchema = z.object({
  name: z.string().min(2, '姓名至少2个字符').max(50, '姓名最多50字符'),
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(8, '密码至少8个字符'),
  username: z
    .string()
    .min(3, '用户名至少3个字符')
    .max(20, '用户名最多20字符')
    .regex(/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线'),
})

export async function POST(req: NextRequest) {
  // 限流检查
  const rateLimit = rateLimitMiddleware(req, rateLimitConfigs.register)
  if (rateLimit) return rateLimit

  try {
    const body = await req.json()
    const validatedData = registerSchema.parse(body)

    // 规范化邮箱和用户名（转小写）
    const normalizedEmail = normalizeEmail(validatedData.email)
    const normalizedUsername = normalizeUsername(validatedData.username)

    // 密码强度检查
    const passwordCheck = checkPasswordStrength(validatedData.password)
    if (!passwordCheck.isValid) {
      return NextResponse.json(
        { error: '密码强度不足', details: passwordCheck.errors },
        { status: 400 }
      )
    }

    // 检查邮箱是否已存在（使用规范化后的邮箱）
    const existingEmail = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingEmail) {
      return NextResponse.json(
        { error: '该邮箱已被注册' },
        { status: 400 }
      )
    }

    // 检查用户名是否已存在（使用规范化后的用户名）
    const existingUsername = await prisma.user.findUnique({
      where: { username: normalizedUsername },
    })

    if (existingUsername) {
      return NextResponse.json(
        { error: '该用户名已被使用' },
        { status: 400 }
      )
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)

    // 创建用户（使用规范化后的数据）
    const user = await prisma.user.create({
      data: {
        name: validatedData.name.trim(),
        email: normalizedEmail,
        username: normalizedUsername,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        image: true,
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '数据验证失败', details: error.errors },
        { status: 400 }
      )
    }
    // 不泄露具体错误信息
    return NextResponse.json(
      { error: '注册失败，请稍后重试' },
      { status: 500 }
    )
  }
}
