'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Loader2, Image as ImageIcon, Tag, X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function WritePage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: [] as string[],
    published: true,
  })
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">请先登录</h1>
          <p className="text-gray-600 mb-6">登录后即可开始创作</p>
          <a href="/login" className="btn-primary">
            前往登录
          </a>
        </div>
      </div>
    )
  }

  function addTag() {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      })
      setTagInput('')
    }
  }

  function removeTag(tag: string) {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('标题和内容不能为空')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success('文章发布成功！')
        router.push(`/posts/${data.id}`)
      } else {
        toast.error(data.error || '发布失败')
      }
    } catch (error) {
      toast.error('发布失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">写文章</h1>
        <div className="flex items-center space-x-4">
          <label className="flex items-center text-sm text-gray-600">
            <input
              type="checkbox"
              checked={formData.published}
              onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-2"
            />
            立即发布
          </label>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                发布中...
              </>
            ) : (
              '发布文章'
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="文章标题"
            className="w-full text-3xl font-bold placeholder-gray-400 border-0 border-b-2 border-gray-200 focus:border-primary-500 focus:ring-0 pb-2"
            required
          />
        </div>

        {/* Tags */}
        <div>
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <Tag className="w-4 h-4 text-gray-400" />
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 bg-primary-100 text-primary-700 rounded text-sm"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-primary-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
            }}
            placeholder="添加标签，按回车确认"
            className="input text-sm"
          />
        </div>

        {/* Content */}
        <div>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="开始写作..."
            className="textarea min-h-[400px] font-mono"
            required
          />
        </div>

        {/* Tips */}
        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
          <p className="font-medium mb-2">写作提示：</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>使用 Markdown 语法格式化内容</li>
            <li>添加相关标签帮助更多人发现你的文章</li>
            <li>优质的标题和封面能吸引更多读者</li>
          </ul>
        </div>
      </form>
    </div>
  )
}
