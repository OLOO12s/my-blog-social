import DOMPurify from 'isomorphic-dompurify'

// XSS 清理配置
const purifyConfig = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'strike', 'del',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li',
    'blockquote', 'code', 'pre',
    'a', 'img',
    'table', 'thead', 'tbody', 'tr', 'th', 'td'
  ],
  ALLOWED_ATTR: [
    'href', 'title', 'target', 'rel',
    'src', 'alt', 'width', 'height',
    'class', 'id'
  ],
  ALLOW_DATA_ATTR: false,
  FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick'],
}

/**
 * 清理 HTML 内容，防止 XSS
 */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, purifyConfig)
}

/**
 * 清理纯文本（用于评论等简单内容）
 */
export function sanitizeText(text: string): string {
  return DOMPurify.sanitize(text, { 
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  })
}

/**
 * 规范化邮箱（转小写并trim）
 */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim()
}

/**
 * 规范化用户名（转小写）
 */
export function normalizeUsername(username: string): string {
  return username.toLowerCase().trim()
}

/**
 * 检查密码强度
 */
export function checkPasswordStrength(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  
  if (password.length < 8) {
    errors.push('密码至少8个字符')
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('密码必须包含大写字母')
  }
  if (!/[a-z]/.test(password)) {
    errors.push('密码必须包含小写字母')
  }
  if (!/[0-9]/.test(password)) {
    errors.push('密码必须包含数字')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}
