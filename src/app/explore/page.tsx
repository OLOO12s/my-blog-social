import { Suspense } from 'react'
import Link from 'next/link'
import { PostList } from '@/components/post-list'
import { TrendingTags } from '@/components/trending-tags'

export default function ExplorePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">发现</h1>
          <Suspense fallback={<div className="space-y-6">加载中...</div>}>
            <PostList />
          </Suspense>
        </div>
        <div>
          <TrendingTags />
        </div>
      </div>
    </div>
  )
}
