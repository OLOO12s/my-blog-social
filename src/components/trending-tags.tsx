import Link from 'next/link'

const tags = [
  { name: '技术', count: 128 },
  { name: '生活', count: 96 },
  { name: '设计', count: 64 },
  { name: '旅行', count: 52 },
  { name: '随笔', count: 48 },
  { name: '摄影', count: 36 },
  { name: '美食', count: 32 },
  { name: '读书', count: 28 },
]

export function TrendingTags() {
  return (
    <div className="card p-6">
      <h3 className="font-bold text-gray-900 mb-4">热门标签</h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link
            key={tag.name}
            href={`/tags/${tag.name}`}
            className="px-3 py-1.5 bg-gray-100 hover:bg-primary-100 text-gray-700 hover:text-primary-700 rounded-lg text-sm transition-colors"
          >
            #{tag.name}
            <span className="ml-1 text-gray-400">{tag.count}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
