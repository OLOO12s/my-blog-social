import { Suspense } from 'react'
import { PostList } from '@/components/post-list'
import { Sidebar } from '@/components/sidebar'
import { TrendingTags } from '@/components/trending-tags'

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">最新文章</h1>
            <div className="flex items-center space-x-2">
              <select className="input py-1.5 text-sm">
                <option value="latest">最新发布</option>
                <option value="popular">最受欢迎</option>
              </select>
            </div>
          </div>
          
          <Suspense fallback={<PostListSkeleton />}>
            <PostList />
          </Suspense>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <TrendingTags />
          <Sidebar />
        </div>
      </div>
    </div>
  )
}

function PostListSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="card p-6 animate-pulse">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full" />
            <div className="space-y-2">
              <div className="w-32 h-4 bg-gray-200 rounded" />
              <div className="w-20 h-3 bg-gray-200 rounded" />
            </div>
          </div>
          <div className="w-3/4 h-6 bg-gray-200 rounded mb-3" />
          <div className="space-y-2">
            <div className="w-full h-4 bg-gray-200 rounded" />
            <div className="w-full h-4 bg-gray-200 rounded" />
            <div className="w-2/3 h-4 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}
