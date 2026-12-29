# 同人网站

暗色文艺风格、传统论坛布局的同人创作社区。技术栈：Next.js 14 + Supabase，部署目标：Vercel。

## 当前版本功能
- 邮箱注册、登录与会话状态
- 论坛版块：同人文、同人图、讨论、站务
- 帖子列表、搜索、评论
- 同人文/同人图原作标签与分级必填；预警标签可选
- 用户标签屏蔽设置
- 关注、举报、站内私信基础界面
- 暗色、白色、红色、橙色四种主题，主题保存在当前浏览器
- 同人图上传限制：JPG/PNG/WEBP/GIF，最大 2MB

## 部署前准备
1. 在 Supabase 创建项目。
2. 在 SQL Editor 执行 supabase/schema.sql。
3. 在 Supabase Project Settings → API 复制 Project URL 和 anon/public key。
4. 在 Vercel 导入本仓库，设置环境变量 NEXT_PUBLIC_SUPABASE_URL 和 NEXT_PUBLIC_SUPABASE_ANON_KEY。
5. 部署后在 Supabase Authentication 设置正确的网站 URL 和重定向地址。

## 本地开发
运行 npm install，然后 npm run dev。

## 安全说明
- 仅使用 Supabase anon/public key；绝不可把 service_role key 或数据库密码放入前端或 Git。
- 数据表启用 RLS。私信只允许发件人与收件人读取。
- 举报记录仅允许举报者读取；管理审核需要后续配置管理员角色。
- 目前私信收件人输入的是用户 UUID，后续可增加用户名搜索与对话界面。
- 标签屏蔽会过滤当前列表；主题选择保存在浏览器本地。
- 此代码更新尚未连接真实 Supabase 项目，也未完成部署与端到端测试。


## 安装到手机（PWA）
本项目包含 Web App Manifest、应用图标和 Service Worker。网站必须通过 HTTPS 正常部署后，才能安装到手机主屏幕。

- **iPhone/iPad：** 使用 Safari 打开网站 → 点“分享” →“添加到主屏幕” →“添加”。
- **Android：** 使用 Chrome 打开网站 → 点浏览器菜单中的“安装应用”或“添加到主屏幕”。

首次访问时需要联网；Service Worker 会缓存基础首页外壳，登录、发帖等实时功能仍需要网络。PWA 不等同于 App Store / Google Play 原生上架。
