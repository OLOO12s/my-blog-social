'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { formatDate } from '@/lib/utils'
import { Heart, MessageCircle, Bookmark } from 'lucide-react'
import type { Post } from '@/types'

export function PostList() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  async function fetchPosts() {
    try {
      const res = await fetch('/api/posts')
      const data = await res.json()
      setPosts(data.posts)
    } catch (error) {
      console.error('Failed to fetch posts:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card p-6 animate-pulse">
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-500">暂无文章</p>
        <Link href="/write" className="btn-primary mt-4 inline-flex">
          写第一篇文章
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <article
          key={post.id}
          className="card hover:shadow-md transition-shadow animate-slide-up"
        >
          {post.coverImage && (
            <Link href={`/posts/${post.id}`}>
              <div className="relative h-48 w-full overflow-hidden">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            </Link>
          )}
          
          <div className="p-6">
            {/* Author */}
            <div className="flex items-center justify-between mb-4">
              <Link
                href={`/users/${post.author.id}`}
                className="flex items-center space-x-3 hover:opacity-80"
              >
                {post.author.image ? (
                  <Image
                    src={post.author.image}
                    alt={post.author.name || ''}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium">
                      {post.author.name?.[0] || '?'}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900">
                    {post.author.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDate(post.createdAt)}
                  </p>
                </div>
              </Link>
              
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                <Bookmark className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <Link href={`/posts/${post.id}`}>
              <h2 className="text-xl font-bold text-gray-900 mb-2 hover:text-primary-600 transition-colors">
                {post.title}
              </h2>
            </Link>
            
            <p className="text-gray-600 line-clamp-3 mb-4">
              {post.content.replace(/[#*`]/g, '').slice(0, 200)}...
            </p>

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.name}`}
                    className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full hover:bg-primary-100 hover:text-primary-600 transition-colors"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center space-x-6 pt-4 border-t border-gray-100">
              <button className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors">
                <Heart className="w-5 h-5" />
                <span className="text-sm">{post._count?.likes || 0}</span>
              </button>
              <Link
                href={`/posts/${post.id}#comments`}
                className="flex items-center space-x-1 text-gray-500 hover:text-primary-600 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm">{post._count?.comments || 0}</span>
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
