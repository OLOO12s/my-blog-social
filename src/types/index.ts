export interface Post {
  id: string
  title: string
  content: string
  published: boolean
  coverImage?: string | null
  createdAt: Date
  updatedAt: Date
  authorId: string
  author: User
  comments: Comment[]
  likes: Like[]
  tags: Tag[]
  _count?: {
    comments: number
    likes: number
  }
}

export interface User {
  id: string
  name?: string | null
  email: string
  image?: string | null
  username?: string | null
  bio?: string | null
  createdAt: Date
  _count?: {
    posts: number
    followers: number
    following: number
  }
}

export interface Comment {
  id: string
  content: string
  createdAt: Date
  author: User
}

export interface Like {
  id: string
  userId: string
  postId: string
  createdAt: Date
}

export interface Tag {
  id: string
  name: string
}

export interface Follow {
  id: string
  followerId: string
  followingId: string
  createdAt: Date
}
