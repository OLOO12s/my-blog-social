# My Blog Social

一个融合个人博客和社交功能的现代化全栈应用。

## 技术栈

- **前端**: Next.js 14 + React + TypeScript + Tailwind CSS
- **后端**: Next.js API Routes + NextAuth.js
- **数据库**: Prisma ORM + SQLite
- **UI组件**: Lucide React Icons

## 功能特性

### 用户系统
- ✅ 用户注册/登录
- ✅ 个人资料管理
- ✅ 头像上传
- ✅ 用户关注系统

### 内容创作
- ✅ 发布文章（支持 Markdown）
- ✅ 文章标签分类
- ✅ 文章封面图片
- ✅ 草稿/发布状态

### 社交互动
- ✅ 文章点赞
- ✅ 评论系统
- ✅ 用户关注
- ✅ 热门标签

### 发现探索
- ✅ 文章列表（分页）
- ✅ 用户列表
- ✅ 标签筛选
- ✅ 搜索功能（预留）

## 快速开始

### 1. 安装依赖

```bash
cd my-blog-social
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件，设置必要的环境变量。

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库 Schema
npm run db:push

# 可选：填充示例数据
npm run db:seed
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 测试账号

系统初始化后会创建以下测试账号：

| 邮箱 | 密码 | 用户名 |
|------|------|--------|
| demo@example.com | password123 | demouser |
| alice@example.com | password123 | alicechen |
| bob@example.com | password123 | bobwang |

## 项目结构

```
my-blog-social/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API 路由
│   │   ├── (auth)/            # 认证相关页面
│   │   ├── posts/[id]/        # 文章详情页
│   │   ├── users/[id]/        # 用户主页
│   │   └── write/             # 写文章页面
│   ├── components/            # React 组件
│   ├── lib/                   # 工具函数和配置
│   ├── types/                 # TypeScript 类型
│   └── hooks/                 # 自定义 Hooks
├── prisma/
│   ├── schema.prisma          # 数据库模型
│   └── seed.ts               # 种子数据
├── public/                    # 静态资源
└── package.json
```

## 数据库模型

- **User**: 用户
- **Post**: 文章
- **Comment**: 评论
- **Like**: 点赞
- **Follow**: 关注关系
- **Tag**: 标签

## 开发命令

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 生产模式
npm start

# 数据库相关
npm run db:generate   # 生成 Prisma Client
npm run db:push       # 推送 Schema 到数据库
npm run db:studio     # 打开 Prisma Studio
npm run db:seed       # 填充种子数据
```

## 自定义配置

### 添加 OAuth 登录

在 `.env.local` 中添加：

```env
GITHUB_ID=your_github_id
GITHUB_SECRET=your_github_secret
```

然后在 `src/lib/auth.ts` 中添加 GitHub Provider。

### 更换数据库

默认使用 SQLite，可以更换为 PostgreSQL：

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

然后在 `.env.local` 中设置 PostgreSQL 连接字符串。

## 许可证

MIT
