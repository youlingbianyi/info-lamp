# 前路灯 Path Lamp

视频下方挂的链接站：讲清初衷、先分享站长（农村大学生 → 测试工程师）经历建立信任，旁边放投稿模板；访客按模板分享后，可查看他人完整故事——互相点亮，抹平一点信息差。

## 本地运行

```powershell
cd info-lamp
npm install
npm run dev
```

打开终端提示的地址（一般是 http://localhost:3000）。

## 你要改的文案

全部在 [`src/content/site.ts`](src/content/site.ts)：

- 站点名 / 一句话 / 初衷段落
- **站长故事**（建议改成你的真实时间线、城市、数字）
- 五套模板问题
- 示例种子故事

投稿数据：未配置 Supabase 时写在 `data/entries.json`；配置后写入云数据库。

## 连接 Supabase（线上存稿）

1. 在 Supabase 项目里打开 **SQL Editor** → New query  
2. 粘贴并运行仓库里的 [`supabase/schema.sql`](supabase/schema.sql)  
3. 打开 **Project Settings → API**，复制：  
   - Project URL  
   - `service_role` secret（不要公开）  
4. 本地创建 `info-lamp/.env.local`（可参考 `.env.example`）：

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=你的service_role
ADMIN_KEY=换成很长的随机串
```

5. Vercel → 项目 → **Settings → Environment Variables** 填同样三项（Production / Preview 都勾上）  
6. 推送代码后 **Redeploy**（Deployments → 最新一次 → Redeploy）

## 真实度 / 审核

- 投稿必须勾选**诚信声明**
- 可选填邮箱 → 提交后点验证链接 → 标签升为「已验证联系方式」
- 站长可在审核台标记「站长核对」
- 每条故事可**举报**；页脚有**免责声明**

审核台：http://localhost:3000/admin  
默认密钥：`local-dev-key`（用环境变量 `ADMIN_KEY` 覆盖）

```powershell
# 或接口通过
curl -X POST "http://localhost:3000/api/admin?key=local-dev-key" -H "Content-Type: application/json" -d "{\"id\":\"投稿id\",\"action\":\"approve\"}"
# action 还可为 reject / founder
```

## 免费域名先跑起来（Vercel）

1. 注册 [Vercel](https://vercel.com)，用 GitHub 登录  
2. 把 `info-lamp` 推到仓库（可单独仓库，或 monorepo 指定 Root Directory = `info-lamp`）  
3. Import Project → Deploy  
4. 得到免费域名：`https://你的项目名.vercel.app`  
5. 把这个链接写进 B 站 / 抖音 / YouTube 简介  

线上地址示例：`https://be-stronger-today.vercel.app`

### 环境变量

见上文「连接 Supabase」。至少应有：

```env
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_KEY=...
```

## 功能对照

| 需求 | 现状 |
|---|---|
| 讲清初衷 + 站长故事 | ✅ 首页 |
| 旁边挂模板 | ✅ 五套 |
| 表单投稿 | ✅ |
| 语音转文字 | ✅ 浏览器 API（Chrome/Edge 较好） |
| 分享链接 | ✅ Web Share / 复制 |
| 邮件草稿 | ✅ mailto |
| 手机+电脑 | ✅ 响应式 |
| 入库 | ✅ 本地 JSON / Supabase（配环境变量后） |
| 分享后可见他人全文 | ✅ localStorage 解锁 |
| 权限审核 | ✅ 管理员 approve 接口 |

## 和自媒体怎么用

视频口播结尾：

> 简介里有「前路灯」链接。我把转行经历放在上面了，也放了模板。你按模板写一条真实经历，提交后就能看到别人的灯。

**带来源的链接（会入库，用于统计哪条视频带来投稿）：**

```text
https://你的域名/?from=bilibili&video=两年足够&topic=转行
https://你的域名/?from=douyin&video=两年足够&topic=career-switch
https://你的域名/?from=youtube&video=two-years&topic=career-switch
```

单篇分享页：`/s/seed-founder`  
提交成功页：`/success`
