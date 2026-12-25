# 同人论坛

这是一个 Next.js + Supabase 的论坛起步项目，适合部署到 Vercel。

## 功能
- 邮箱注册、登录
- 公开浏览帖子
- 登录后发布文字帖子
- 帖子分类和搜索
- 图片上传（需要创建 Supabase Storage bucket）
- 浅色、蓝色、夜间主题切换

## 部署概览
1. 创建 Supabase 项目。
2. 在 Supabase SQL Editor 执行 `supabase/schema.sql`。
3. 在项目根目录配置 `.env.local`，填写 Supabase Project URL 和 anon/public key。
4. 将代码上传到 GitHub。
5. 在 Vercel 导入 GitHub 仓库，并设置相同的环境变量。

## 环境变量
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

不要公开 service_role key 或数据库密码。
