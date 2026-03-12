import { NextRequest, NextResponse } from 'next/server'

// 简单的内存限流器（生产环境建议使用 Redis）
interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

const store: RateLimitStore = {}

interface RateLimitConfig {
  windowMs: number  // 时间窗口（毫秒）
  maxRequests: number  // 最大请求数
}

const defaultConfig: RateLimitConfig = {
  windowMs: 60 * 1000,  // 1分钟
  maxRequests: 10,
}

/**
 * 获取客户端 IP
 */
function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : req.ip
  return ip || 'unknown'
}

/**
 * 检查是否超过限流
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = defaultConfig
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const key = `${identifier}`
  
  // 清理过期的记录
  if (store[key] && store[key].resetTime < now) {
    delete store[key]
  }
  
  // 初始化或更新记录
  if (!store[key]) {
    store[key] = {
      count: 1,
      resetTime: now + config.windowMs,
    }
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: store[key].resetTime,
    }
  }
  
  // 检查是否超过限制
  if (store[key].count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: store[key].resetTime,
    }
  }
  
  // 增加计数
  store[key].count++
  
  return {
    allowed: true,
    remaining: config.maxRequests - store[key].count,
    resetTime: store[key].resetTime,
  }
}

/**
 * API 路由限流中间件
 */
export function rateLimitMiddleware(
  req: NextRequest,
  config?: RateLimitConfig
): NextResponse | null {
  const ip = getClientIp(req)
  const path = req.nextUrl.pathname
  const identifier = `${ip}:${path}`
  
  const result = checkRateLimit(identifier, config)
  
  if (!result.allowed) {
    return NextResponse.json(
      { 
        error: '请求过于频繁，请稍后再试',
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
      },
      { 
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(config?.maxRequests || defaultConfig.maxRequests),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(result.resetTime / 1000)),
        },
      }
    )
  }
  
  return null
}

// 针对不同 API 的限流配置
export const rateLimitConfigs = {
  // 注册：每小时5次
  register: { windowMs: 60 * 60 * 1000, maxRequests: 5 },
  // 登录：每15分钟10次
  login: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
  // 创建文章：每分钟5次
  createPost: { windowMs: 60 * 1000, maxRequests: 5 },
  // 评论：每分钟10次
  comment: { windowMs: 60 * 1000, maxRequests: 10 },
  // 点赞：每分钟30次
  like: { windowMs: 60 * 1000, maxRequests: 30 },
  // 关注：每分钟10次
  follow: { windowMs: 60 * 1000, maxRequests: 10 },
  // 默认
  default: defaultConfig,
}
