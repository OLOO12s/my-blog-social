import Link from 'next/link'
import { PenSquare, Users, TrendingUp } from 'lucide-react'

export function Sidebar() {
  return (
    <div className="card p-6">
      <h3 className="font-bold text-gray-900 mb-4">开始创作</h3>
      <p className="text-gray-600 text-sm mb-4">
        分享你的故事、知识和见解，与志同道合的人交流。
      </p>
      <Link href="/write" className="btn-primary w-full">
        <PenSquare className="w-4 h-4 mr-2" />
        写文章
      </Link>
      
      <div className="mt-6 pt-6 border-t border-gray-100">
        <h4 className="font-medium text-gray-900 mb-3">快捷链接</h4>
        <ul className="space-y-2">
          <li>
            <Link
              href="/explore"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              热门文章
            </Link>
          </li>
          <li>
            <Link
              href="/users"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors"
            >
              <Users className="w-4 h-4 mr-2" />
              发现用户
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
