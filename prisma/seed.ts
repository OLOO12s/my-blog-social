import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 创建示例用户
  const hashedPassword = await bcrypt.hash('password123', 10)
  
  const user1 = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      username: 'demouser',
      bio: '热爱分享生活和技术的前端开发者 🚀',
      password: hashedPassword,
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice Chen',
      username: 'alicechen',
      bio: '设计师 | 摄影爱好者 📸',
      password: hashedPassword,
    },
  })

  const user3 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob Wang',
      username: 'bobwang',
      bio: '全栈工程师 | 开源贡献者 💻',
      password: hashedPassword,
    },
  })

  // 创建标签
  const tags = await Promise.all([
    prisma.tag.upsert({ where: { name: '技术' }, update: {}, create: { name: '技术' } }),
    prisma.tag.upsert({ where: { name: '生活' }, update: {}, create: { name: '生活' } }),
    prisma.tag.upsert({ where: { name: '设计' }, update: {}, create: { name: '设计' } }),
    prisma.tag.upsert({ where: { name: '旅行' }, update: {}, create: { name: '旅行' } }),
    prisma.tag.upsert({ where: { name: '随笔' }, update: {}, create: { name: '随笔' } }),
  ])

  // 创建示例文章
  const posts = await Promise.all([
    prisma.post.create({
      data: {
        title: '我的第一篇博客文章',
        content: `欢迎来到我的博客！这是我写的第一篇文章。

在这里，我将分享我的技术心得、生活感悟和旅行见闻。

## 关于这个博客

这个博客使用 Next.js 构建，配合 Tailwind CSS 进行样式设计。整个项目采用现代化的技术栈，包括：

- Next.js 14 App Router
- Prisma ORM
- NextAuth.js 认证
- Tailwind CSS

希望你会喜欢这里的分享！`,
        published: true,
        authorId: user1.id,
        tags: { connect: [{ name: '技术' }, { name: '随笔' }] },
      },
    }),
    prisma.post.create({
      data: {
        title: '如何提高编程效率',
        content: `作为一个开发者，提高工作效率是我们永恒的追求。

## 1. 善用工具

现代开发工具已经非常成熟，善用 IDE、代码片段、自动化工具可以大幅提升效率。

## 2. 保持专注

番茄工作法是一种很好的时间管理方法。25分钟专注工作，5分钟休息。

## 3. 持续学习

技术更新很快，保持学习的心态非常重要。`,
        published: true,
        authorId: user2.id,
        tags: { connect: [{ name: '技术' }] },
      },
    }),
    prisma.post.create({
      data: {
        title: '春日赏花记',
        content: `春天来了，樱花盛开的季节终于到了。

上周末和朋友们一起去公园赏花，粉色的樱花大道美得让人心醉。

生活中不缺少美，只是缺少发现美的眼睛。`,
        published: true,
        authorId: user3.id,
        tags: { connect: [{ name: '生活' }, { name: '旅行' }] },
      },
    }),
  ])

  // 创建关注关系
  await prisma.follow.createMany({
    data: [
      { followerId: user1.id, followingId: user2.id },
      { followerId: user1.id, followingId: user3.id },
      { followerId: user2.id, followingId: user1.id },
      { followerId: user3.id, followingId: user1.id },
    ],
    skipDuplicates: true,
  })

  // 创建点赞
  await prisma.like.createMany({
    data: [
      { userId: user2.id, postId: posts[0].id },
      { userId: user3.id, postId: posts[0].id },
      { userId: user1.id, postId: posts[1].id },
      { userId: user3.id, postId: posts[1].id },
      { userId: user1.id, postId: posts[2].id },
      { userId: user2.id, postId: posts[2].id },
    ],
    skipDuplicates: true,
  })

  // 创建评论
  await prisma.comment.createMany({
    data: [
      { content: '写得太好了！期待更多内容', authorId: user2.id, postId: posts[0].id },
      { content: '谢谢分享，学到了很多', authorId: user3.id, postId: posts[1].id },
      { content: '照片拍得真美！', authorId: user1.id, postId: posts[2].id },
    ],
  })

  console.log('✅ Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
