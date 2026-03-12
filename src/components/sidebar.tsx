import Link from 'next/link'
import { PenSquare, Users, TrendingUp, Bookmark, Heart } from 'lucide-react'

export function Sidebar() {
  return (
    <div className="space-y-4">
      {/* 创作卡片 */}
      <div className="card p-5 bg-gradient-to-br from-primary-500 to-purple-600 text-white">
        <h3 className="font-bold text-lg mb-2">分享你的生活</h3>
        <p className="text-white/80 text-sm mb-4">
          记录美好瞬间，发现有趣内容
        </p>
        <Link href="/write" className="inline-flex items-center px-4 py-2 bg-white text-primary-600 rounded-full text-sm font-medium hover:bg-white/90 transition-colors">
          <PenSquare className="w-4 h-4 mr-2" />
          发布笔记
        </Link>
      </div>

      {/* 快捷入口 */}
      <div className="card p-4">
        <h4 className="font-medium text-gray-900 mb-3 text-sm">快捷入口</h4>
        <ul className="space-y-2">
          <li>
            <Link
              href="/explore"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors py-1.5"
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              <span className="text-sm">发现</span>
            </Link>
          </li>
          <li>
            <Link
              href="/users"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors py-1.5"
            >
              <Users className="w-4 h-4 mr-3" />
              <span className="text-sm">关注用户</span>
            </Link>
          </li>
          <li>
            <Link
              href="/saved"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors py-1.5"
            >
              <Bookmark className="w-4 h-4 mr-3" />
              <span className="text-sm">我的收藏</span>
            </Link>
          </li>
          <li>
            <Link
              href="/liked"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors py-1.5"
            >
              <Heart className="w-4 h-4 mr-3" />
              <span className="text-sm">赞过的</span>
            </Link>
          </li>
        </ul>
      </div>

      {/* 关于 */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-400">
          <Link href="/about" className="hover:text-gray-600">关于我们</Link>
          <Link href="/terms" className="hover:text-gray-600">用户协议</Link>
          <Link href="/privacy" className="hover:text-gray-600">隐私政策</Link>
          <Link href="/contact" className="hover:text-gray-600">联系方式</Link>
        </div>
        <p className="text-xs text-gray-300 mt-3">© 2024 MyBlog. All rights reserved.</p>
      </div>
    </div>
  )
}
