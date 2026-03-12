'use client'

'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Bookmark, MessageCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { PostDrawer } from './post-drawer'
import type { Post } from '@/types'
import toast from 'react-hot-toast'

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showHeart, setShowHeart] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // 双击点赞
  const handleDoubleClick = async () => {
    if (!liked) {
      setLiked(true)
      setShowHeart(true)
      
      // 触发点赞 API
      try {
        await fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
      } catch (error) {
        // 静默处理
      }
      
      // 隐藏动画
      setTimeout(() => setShowHeart(false), 800)
    }
  }

  // 收藏
  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    setSaved(!saved)
    toast.success(saved ? '已取消收藏' : '已收藏')
    
    // TODO: 调用收藏 API
  }

  // 图片高度计算（模拟瀑布流）
  const aspectRatio = post.coverImage ? 1 : 1.2 // 默认比例

  return (
    <>
      <div className="mb-4 group cursor-pointer" onClick={() => setIsDrawerOpen(true)}>
      <div className="relative overflow-hidden rounded-xl bg-gray-100">
        {/* 图片区域 - 可双击点赞 */}
        <div 
          className="relative cursor-pointer"
          onDoubleClick={handleDoubleClick}
          style={{ aspectRatio }}
        >
          <div>
            {post.coverImage ? (
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setImageLoaded(true)}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-purple-100">
                <span className="text-4xl">📝</span>
              </div>
            )}
          </div>

          {/* 悬浮遮罩 */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

          {/* 收藏按钮 - 悬浮显示 */}
          <button
            onClick={handleSave}
            className="absolute top-2 right-2 p-2 rounded-full bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-md hover:bg-white"
          >
            <Bookmark 
              className={`w-4 h-4 ${saved ? 'fill-primary-600 text-primary-600' : 'text-gray-600'}`}
            />
          </button>

          {/* 双击点赞动画 */}
          <AnimatePresence>
            {showHeart && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <Heart className="w-20 h-20 text-red-500 fill-red-500 drop-shadow-lg" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-3">
        {/* 标题 */}
        <Link href={`/posts/${post.id}`}>
          <h3 className="font-medium text-gray-900 line-clamp-2 text-sm leading-relaxed hover:text-primary-600 transition-colors">
            {post.title}
          </h3>
        </Link>

        {/* 底部信息 */}
        <div className="flex items-center justify-between mt-2">
          <Link 
            href={`/users/${post.author.id}`}
            className="flex items-center space-x-1.5 group/author"
            onClick={(e) => e.stopPropagation()}
          >
            {post.author.image ? (
              <Image
                src={post.author.image}
                alt={post.author.name || ''}
                width={20}
                height={20}
                className="rounded-full"
              />
            ) : (
              <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-xs text-primary-600">
                  {post.author.name?.[0] || '?'}
                </span>
              </div>
            )}
            <span className="text-xs text-gray-500 group-hover/author:text-primary-600 transition-colors">
              {post.author.name}
            </span>
          </Link>

          <div className="flex items-center space-x-3 text-gray-400">
            <span className="flex items-center space-x-1 text-xs">
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{(post._count?.likes || 0) + (liked ? 1 : 0)}</span>
            </span>
          </div>
        </div>
      </div>

      {/* 抽屉式详情页 */}
      <PostDrawer
        postId={post.id}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  )
}
