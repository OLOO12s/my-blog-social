# 🚀 部署到 Vercel 指南

## 快速部署（推荐）

### 方式一：使用 Vercel CLI（命令行）

1. **安装 Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **登录 Vercel**
   ```bash
   vercel login
   ```

3. **部署项目**
   ```bash
   cd my-blog-social
   vercel --prod
   ```

### 方式二：GitHub + Vercel（推荐）

1. **创建 GitHub 仓库**
   - 访问 https://github.com/new
   - 创建一个新的仓库（如 `my-blog-social`）
   - 不要初始化 README（项目已有）

2. **推送代码到 GitHub**
   ```bash
   cd my-blog-social
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/my-blog-social.git
   git push -u origin main
   ```

3. **导入到 Vercel**
   - 访问 https://vercel.com/new
   - 选择 GitHub 并授权
   - 选择你的仓库 `my-blog-social`
   - 点击 **Deploy**

4. **配置环境变量**
   在 Vercel Dashboard 中设置：
   ```
   NEXTAUTH_SECRET=你的随机字符串（至少32位）
   NEXTAUTH_URL=https://你的域名.vercel.app
   DATABASE_URL=file:./dev.db
   ```

### 方式三：Vercel 一键部署按钮

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F你的用户名%2Fmy-blog-social&env=NEXTAUTH_SECRET,NEXTAUTH_URL&envDescription=NextAuth.js%20configuration&envLink=https%3A%2F%2Fnext-auth.js.org%2Fdeployment%2Fvercel)

## 环境变量配置

部署完成后，在 Vercel Dashboard → Project Settings → Environment Variables 中设置：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `NEXTAUTH_SECRET` | `your-secret-key-min-32-chars-long` | 用于加密会话，使用随机字符串 |
| `NEXTAUTH_URL` | `https://your-domain.vercel.app` | 你的 Vercel 域名 |
| `DATABASE_URL` | `file:./dev.db` | SQLite 数据库路径 |

### 生成随机密钥

```bash
openssl rand -base64 32
```

或者访问 https://generate-secret.vercel.app/32

## 数据库说明

本项目使用 **SQLite** 数据库，数据存储在文件系统中：

- 优点：无需配置数据库服务器，零成本
- 缺点：数据存储在单个文件中，不适合高并发

### 初始化数据

部署后首次访问前，需要运行：

```bash
# 本地执行（如果你有数据库文件）
npx prisma db push
npm run db:seed
```

或者在 Vercel 的 Functions 中自动初始化。

## 自定义域名（可选）

1. 在 Vercel Dashboard 中选择你的项目
2. 进入 Settings → Domains
3. 添加你的域名
4. 按照提示配置 DNS

## 更新部署

每次推送代码到 GitHub，Vercel 会自动重新部署：

```bash
git add .
git commit -m "更新内容"
git push origin main
```

## 常见问题

### 1. 构建失败

检查 `vercel.json` 配置是否正确，确保 `buildCommand` 包含 `prisma generate`。

### 2. 数据库文件丢失

Vercel 的文件系统是临时的，部署后文件会重置。
- 短期方案：使用 SQLite + 定期备份
- 长期方案：迁移到 PostgreSQL（推荐 Supabase 或 Railway）

### 3. 图片上传问题

Vercel 不适合存储用户上传的文件，建议使用：
- Cloudinary（免费额度充足）
- AWS S3
- 或其他图床服务

## 技术支持

- Vercel 文档：https://vercel.com/docs
- Next.js 部署：https://nextjs.org/docs/deployment
- 有问题？在 GitHub Issues 中提问
