import { Suspense } from 'react'
import { CategoryTabs } from '@/components/category-tabs'
import { MasonryGrid } from '@/components/masonry-grid'
import { Sidebar } from '@/components/sidebar'
import { TrendingTags } from '@/components/trending-tags'
import { prisma } from '@/lib/prisma'
import type { Post } from '@/types'

async function getPosts(): Promise<Post[]> {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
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
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return posts
  } catch (error) {
    return []
  }
}

export default async function HomePage() {
  const posts = await getPosts()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 分类标签栏 */}
      <CategoryTabs />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content - 瀑布流 */}
          <div className="lg:col-span-3">
            <Suspense fallback={<LoadingSkeleton />}>
              {posts.length > 0 ? (
                <MasonryGrid posts={posts} />
              ) : (
                <EmptyState />
              )}
            </Suspense>
          </div>

          {/* Sidebar */}
          <div className="hidden lg:block space-y-6">
            <TrendingTags />
            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="columns-2 gap-4">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="mb-4 break-inside-avoid">
          <div className="bg-gray-200 rounded-xl animate-pulse" style={{ height: `${200 + i * 50}px` }} />
          <div className="mt-2 h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
          <div className="mt-2 h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">📝</div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">还没有内容</h3>
      <p className="text-gray-500 mb-4">成为第一个发布笔记的人吧！</p>
      <a href="/write" className="btn-primary inline-flex">
        发布笔记
      </a>
    </div>
  )
}
