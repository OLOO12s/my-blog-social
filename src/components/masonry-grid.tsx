'use client'

import Masonry from 'react-masonry-css'
import { PostCard } from './post-card'
import type { Post } from '@/types'

interface MasonryGridProps {
  posts: Post[]
}

const breakpointColumns = {
  default: 2,
  768: 2,
  640: 1,
}

export function MasonryGrid({ posts }: MasonryGridProps) {
  return (
    <Masonry
      breakpointCols={breakpointColumns}
      className="flex -ml-4 w-auto"
      columnClassName="pl-4 bg-clip-padding"
    >
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </Masonry>
  )
}
