'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, MessageCircle, Share2, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { MarkdownRenderer } from './markdown-renderer'
import type { Post } from '@/types'
import toast from 'react-hot-toast'

interface PostDrawerProps {
  postId: string
  isOpen: boolean
  onClose: () => void
}

export function PostDrawer({ postId, isOpen, onClose }: PostDrawerProps) {
  const router = useRouter()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (isOpen && postId) {
      fetchPost()
    }
  }, [isOpen, postId])

  async function fetchPost() {
    setLoading(true)
    try {
      const res = await fetch(`/api/posts/${postId}`)
      const data = await res.json()
      if (res.ok) {
        setPost(data)
        setLiked(data.likes?.some((l: any) => l.userId))
      }
    } catch (error) {
      toast.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    try {
      if (liked) {
        await fetch(`/api/posts/${postId}/like`, { method: 'DELETE' })
      } else {
        await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
      }
      setLiked(!liked)
    } catch (error) {
      toast.error('操作失败')
    }
  }

  // 模拟多图（实际应从 post.images 获取）
  const images = post?.coverImage ? [post.coverImage] : []

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* 抽屉内容 */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full md:w-[800px] bg-white z-50 shadow-2xl overflow-hidden"
          >
            {loading ? (
              <LoadingView />
            ) : post ? (
              <div className="h-full flex flex-col md:flex-row">
                {/* 左侧：图片轮播 */}
                <div className="relative w-full md:w-1/2 bg-gray-100 flex-shrink-0">
                  {images.length > 0 ? (
                    <>
                      <Image
                        src={images[currentImageIndex]}
                        alt={post.title}
                        fill
                        className="object-cover"
                      />
                      
                      {/* 图片切换按钮 */}
                      {images.length > 1 && (
                        <>
                          <button
                            onClick={() => setCurrentImageIndex(Math.max(0, currentImageIndex - 1))}
                            disabled={currentImageIndex === 0}
                            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 disabled:opacity-30"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => setCurrentImageIndex(Math.min(images.length - 1, currentImageIndex + 1))}
                            disabled={currentImageIndex === images.length - 1}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 disabled:opacity-30"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}

                      {/* 图片指示器 */}
                      {images.length > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-1.5">
                          {images.map((_, i) => (
                            <div
                              key={i}
                              className={`w-1.5 h-1.5 rounded-full ${
                                i === currentImageIndex ? 'bg-white' : 'bg-white/50'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-6xl">📝</span>
                    </div>
                  )}
                </div>

                {/* 右侧：内容和评论 */}
                <div className="flex-1 flex flex-col bg-white">
                  {/* 头部 */}
                  <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center space-x-3">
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
                        <p className="font-medium text-gray-900">{post.author.name}</p>
                        <p className="text-xs text-gray-500">{formatDate(post.createdAt)}</p>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* 可滚动内容区 */}
                  <div className="flex-1 overflow-y-auto">
                    {/* 标题和内容 */}
                    <div className="p-4">
                      <h1 className="text-xl font-bold text-gray-900 mb-4">{post.title}</h1>
                      <MarkdownRenderer content={post.content} />
                      
                      {/* 标签 */}
                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {post.tags.map((tag) => (
                            <span
                              key={tag.id}
                              className="text-primary-600 text-sm hover:underline cursor-pointer"
                            >
                              #{tag.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 评论区 */}
                    <div className="border-t px-4 py-4">
                      <h3 className="font-medium text-gray-900 mb-4">
                        评论 ({post._count?.comments || 0})
                      </h3>
                      <div className="space-y-4">
                        {post.comments?.map((comment: any) => (
                          <div key={comment.id} className="flex space-x-3">
                            {comment.author.image ? (
                              <Image
                                src={comment.author.image}
                                alt={comment.author.name || ''}
                                width={32}
                                height={32}
                                className="rounded-full"
                              />
                            ) : (
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                <span className="text-xs">{comment.author.name?.[0]}</span>
                              </div>
                            )}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-sm">{comment.author.name}</span>
                                <span className="text-xs text-gray-400">
                                  {formatDate(comment.createdAt)}
                                </span>
                              </div>
                              <p className="text-gray-700 text-sm mt-1">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 底部操作栏 */}
                  <div className="border-t p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={handleLike}
                          className={`flex items-center space-x-1 ${liked ? 'text-red-500' : 'text-gray-600'}`}
                        >
                          <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''}`} />
                          <span className="text-sm">{post._count?.likes || 0}</span>
                        </button>
                        <button className="flex items-center space-x-1 text-gray-600">
                          <MessageCircle className="w-6 h-6" />
                          <span className="text-sm">{post._count?.comments || 0}</span>
                        </button>
                        <button className="text-gray-600">
                          <Share2 className="w-6 h-6" />
                        </button>
                      </div>
                      <button
                        onClick={() => setSaved(!saved)}
                        className={saved ? 'text-primary-600' : 'text-gray-600'}
                      >
                        <Bookmark className={`w-6 h-6 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    
                    {/* 评论输入 */}
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="说点什么..."
                        className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                      <button className="text-primary-600 font-medium text-sm">发送</button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-gray-500">内容不存在</p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function LoadingView() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="animate-pulse space-y-4 w-full max-w-md px-4">
        <div className="h-64 bg-gray-200 rounded-lg" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  )
}
