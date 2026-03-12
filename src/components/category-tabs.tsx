'use client'

import { useState } from 'react'
import Link from 'next/link'

const categories = [
  { id: 'all', name: '推荐', href: '/' },
  { id: 'food', name: '美食', href: '/?tag=美食' },
  { id: 'travel', name: '旅行', href: '/?tag=旅行' },
  { id: 'tech', name: '数码', href: '/?tag=技术' },
  { id: 'fashion', name: '穿搭', href: '/?tag=穿搭' },
  { id: 'beauty', name: '美妆', href: '/?tag=美妆' },
  { id: 'life', name: '生活', href: '/?tag=生活' },
  { id: 'photo', name: '摄影', href: '/?tag=摄影' },
  { id: 'pet', name: '宠物', href: '/?tag=宠物' },
  { id: 'home', name: '家居', href: '/?tag=家居' },
]

export function CategoryTabs() {
  const [active, setActive] = useState('all')

  return (
    <div className="sticky top-16 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-1 py-3 overflow-x-auto scrollbar-hide">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              onClick={() => setActive(cat.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                active === cat.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
