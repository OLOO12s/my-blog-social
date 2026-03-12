'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { formatDate } from '@/lib/utils'
import { Heart, MessageCircle, Share2, Bookmark, ArrowLeft } from 'lucide-react'
import { MarkdownRenderer } from '@/components/markdown-renderer'
import type { Post } from '@/types'
import toast from 'react-hot-toast'

export default function PostPage() {
  const { id } = useParams()
  const { data: session } = useSession()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    fetchPost()
  }, [id])

  async function fetchPost() {
    try {
      const res = await fetch(`/api/posts/${id}`)
      const data = await res.json()
      if (res.ok) {
        setPost(data)
        setLiked(data.likes.some((l: any) => l.userId === session?.user?.id))
      }
    } catch (error) {
      // 静默处理错误
    } finally {
      setLoading(false)
    }
  }

  async function handleLike() {
    if (!session) {
      toast.error('请先登录')
      return
    }

    try {
      if (liked) {
        await fetch(`/api/posts/${id}/like`, { method: 'DELETE' })
        setLiked(false)
      } else {
        await fetch(`/api/posts/${id}/like`, { method: 'POST' })
        setLiked(true)
      }
    } catch (error) {
      toast.error('操作失败')
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="card p-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">文章不存在</h1>
        <Link href="/" className="btn-primary mt-4 inline-flex">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回首页
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        返回首页
      </Link>

      <article className="card overflow-hidden">
        {post.coverImage && (
          <div className="relative h-64 md:h-96 w-full">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
            />
          </div>
        )}

        <div className="p-6 md:p-10">
          {/* Author */}
          <div className="flex items-center justify-between mb-6">
            <Link
              href={`/users/${post.author.id}`}
              className="flex items-center space-x-3 hover:opacity-80"
            >
              {post.author.image ? (
                <Image
                  src={post.author.image}
                  alt={post.author.name || ''}
                  width={48}
                  height={48}
                  className="rounded-full"
                />
              ) : (
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-medium text-lg">
                    {post.author.name?.[0] || '?'}
                  </span>
                </div>
              )}
              <div>
                <p className="font-medium text-gray-900">{post.author.name}</p>
                <p className="text-sm text-gray-500">
                  {formatDate(post.createdAt)}
                </p>
              </div>
            </Link>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            {post.title}
          </h1>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}

          {/* Content - 使用安全的 Markdown 渲染 */}
          <MarkdownRenderer content={post.content} />

          {/* Actions */}
          <div className="flex items-center justify-between pt-8 mt-8 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLike}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  liked
                    ? 'text-red-500 bg-red-50'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                <span>{post._count?.likes || 0}</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
                <MessageCircle className="w-5 h-5" />
                <span>{post._count?.comments || 0}</span>
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                <Bookmark className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <section id="comments" className="mt-8 card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          评论 ({post._count?.comments || 0})
        </h2>
        
        {session ? (
          <CommentForm postId={post.id} onCommentAdded={fetchPost} />
        ) : (
          <p className="text-gray-500 text-center py-4">
            请{' '}
            <Link href="/login" className="text-primary-600 hover:underline">
              登录
            </Link>{' '}
            后发表评论
          </p>
        )}

        <div className="mt-6 space-y-4">
          {post.comments?.map((comment) => (
            <div key={comment.id} className="flex space-x-3 p-4 bg-gray-50 rounded-lg">
              {comment.author.image ? (
                <Image
                  src={comment.author.image}
                  alt={comment.author.name || ''}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              ) : (
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-medium">
                    {comment.author.name?.[0] || '?'}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900">
                    {comment.author.name}
                  </span>
                  <span className="text-sm text-gray-500">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                {/* 评论内容使用纯文本渲染，防止 XSS */}
                <p className="text-gray-700 mt-1 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function CommentForm({ postId, onCommentAdded }: { postId: string; onCommentAdded: () => void }) {
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return

    setSubmitting(true)
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })

      if (res.ok) {
        setContent('')
        onCommentAdded()
        toast.success('评论已发布')
      } else {
        const data = await res.json()
        toast.error(data.error || '评论失败')
      }
    } catch (error) {
      toast.error('评论失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex space-x-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="写下你的评论..."
        className="textarea flex-1"
        rows={2}
        maxLength={1000}
        required
      />
      <button
        type="submit"
        disabled={submitting}
        className="btn-primary self-end"
      >
        {submitting ? '发布中...' : '发布'}
      </button>
    </form>
  )
}
