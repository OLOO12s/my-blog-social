'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { formatDate } from '@/lib/utils'
import { MapPin, Calendar, Link as LinkIcon, Users, FileText, Heart, MessageCircle } from 'lucide-react'
import type { User, Post } from '@/types'
import toast from 'react-hot-toast'

interface UserProfile extends User {
  isFollowing: boolean
  isSelf: boolean
}

export default function UserPage() {
  const { id } = useParams()
  const { data: session } = useSession()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'posts' | 'likes'>('posts')

  useEffect(() => {
    fetchUser()
    fetchUserPosts()
  }, [id])

  async function fetchUser() {
    try {
      const res = await fetch(`/api/users/${id}`)
      const data = await res.json()
      if (res.ok) setUser(data)
    } catch (error) {
      console.error('Failed to fetch user:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchUserPosts() {
    try {
      const res = await fetch(`/api/users/${id}/posts`)
      const data = await res.json()
      if (res.ok) setPosts(data.posts)
    } catch (error) {
      console.error('Failed to fetch posts:', error)
    }
  }

  async function handleFollow() {
    if (!session) {
      toast.error('请先登录')
      return
    }

    try {
      if (user?.isFollowing) {
        await fetch(`/api/users/${id}/follow`, { method: 'DELETE' })
        setUser((prev) => prev && { ...prev, isFollowing: false })
      } else {
        await fetch(`/api/users/${id}/follow`, { method: 'POST' })
        setUser((prev) => prev && { ...prev, isFollowing: true })
      }
    } catch (error) {
      toast.error('操作失败')
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="card p-8 animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4" />
          <div className="h-8 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">用户不存在</h1>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="card overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-primary-500 to-purple-600" />
        <div className="px-6 pb-6">
          <div className="relative flex flex-col md:flex-row md:items-end -mt-12 mb-4">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name || ''}
                width={120}
                height={120}
                className="rounded-full border-4 border-white shadow-lg"
              />
            ) : (
              <div className="w-28 h-28 bg-primary-100 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                <span className="text-primary-600 font-bold text-4xl">
                  {user.name?.[0] || '?'}
                </span>
              </div>
            )}
            
            <div className="mt-4 md:mt-0 md:ml-6 flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-500">@{user.username}</p>
            </div>
            
            {!user.isSelf && (
              <div className="mt-4 md:mt-0">
                <button
                  onClick={handleFollow}
                  className={`btn ${
                    user.isFollowing
                      ? 'btn-secondary'
                      : 'btn-primary'
                  }`}
                >
                  {user.isFollowing ? '已关注' : '关注'}
                </button>
              </div>
            )}
          </div>

          {user.bio && (
            <p className="text-gray-700 mb-4">{user.bio}</p>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              加入于 {new Date(user.createdAt).toLocaleDateString('zh-CN')}
            </span>
          </div>

          <div className="flex gap-6 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <span className="block text-xl font-bold text-gray-900">
                {user._count?.posts || 0}
              </span>
              <span className="text-sm text-gray-500">文章</span>
            </div>
            <div className="text-center">
              <span className="block text-xl font-bold text-gray-900">
                {user._count?.followers || 0}
              </span>
              <span className="text-sm text-gray-500">关注者</span>
            </div>
            <div className="text-center">
              <span className="block text-xl font-bold text-gray-900">
                {user._count?.following || 0}
              </span>
              <span className="text-sm text-gray-500">关注</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6 w-fit">
        <button
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'posts'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <FileText className="w-4 h-4 inline mr-2" />
          文章
        </button>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500">暂无文章</p>
          </div>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="card p-6 hover:shadow-md transition-shadow">
              <Link href={`/posts/${post.id}`}>
                <h2 className="text-xl font-bold text-gray-900 mb-2 hover:text-primary-600">
                  {post.title}
                </h2>
              </Link>
              <p className="text-gray-600 line-clamp-2 mb-4">
                {post.content.replace(/[#*`]/g, '').slice(0, 150)}...
              </p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>{formatDate(post.createdAt)}</span>
                <div className="flex items-center space-x-4">
                  <span className="flex items-center">
                    <Heart className="w-4 h-4 mr-1" />
                    {post._count?.likes || 0}
                  </span>
                  <span className="flex items-center">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    {post._count?.comments || 0}
                  </span>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
