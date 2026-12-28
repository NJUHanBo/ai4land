# 部署说明（GitHub + Cloudflare Pages）

本站使用纯静态 Astro 构建（输出目录 `dist/`），推荐直接通过 **GitHub + Cloudflare Pages** 自动发布。

## 1. 连接 GitHub 仓库到 Cloudflare Pages

1. 打开 Cloudflare 后台：**Workers & Pages → Create → Pages → Connect to Git**。
2. 选择仓库 `NJUHanBo/ai4land`（分支 `main`）。
3. 构建参数：
   - Framework preset：**Astro**
   - Build command：`npm run build`
   - Build output directory：`dist`
4. 点击 **Save and Deploy**。

## 2. 绑定主域名 `ai4land.org`

1. 部署成功后进入该 Pages 项目的 **Custom domains** 标签页。
2. 点击 **Set up a custom domain**，输入 `ai4land.org` 并确认（Cloudflare 会自动添加 DNS 与 HTTPS 证书）。
3. 如需支持 `www.ai4land.org`，同样添加一个自定义域名，或在 Cloudflare Redirect Rules 中将 `www.ai4land.org` 301 跳转至 `https://ai4land.org`。

## 3. 将 `ai4land.com` 301 跳转到 `ai4land.org`

1. 在 Cloudflare 后台选中 `ai4land.com` → **DNS → Records**，添加两条代理开启（橙色云朵）的占位记录：
   - `A` 记录，Name `@`，IPv4 `192.0.2.1`，Proxy status **Proxied**
   - `A` 记录，Name `www`，IPv4 `192.0.2.1`，Proxy status **Proxied**
2. 进入 `ai4land.com` → **Rules → Redirect Rules → Create rule**（或选模板 **Redirect to a Different Domain**）：
   - 匹配条件：**All incoming requests**
   - Type：**Dynamic**
   - Expression：`concat("https://ai4land.org", http.request.uri.path)`
   - Status code：**301**
   - 勾选 **Preserve query string** 并部署。

## 4. 开启站内留言板与邮件通知（约 2 分钟）

代码已内置 Cloudflare Pages Function（`functions/api/messages.js`）与 `/contact` 留言页，在 Cloudflare 后台绑定存储即可立刻生效：

1. **创建 KV 命名空间**：Cloudflare 后台左侧 **Storage & Databases → Workers KV → Create a namespace**，命名为 `AI4LAND_MESSAGES`。
2. **绑定到 Pages 项目**：进入 **Workers & Pages → ai4land → Settings → Bindings → Add → KV namespace**：
   - Variable name：`AI4LAND_MESSAGES`（必须完全一致）
   - KV namespace：选择刚建好的 `AI4LAND_MESSAGES`
   - 同时勾选 Production 与 Preview。
3. **开启新留言邮件通知（可选但推荐）**：
   - 访问 [web3forms.com](https://web3forms.com)，填 `hanbonju@nju.edu.cn` 免费领一个 Access Key（约 30 秒，无需注册）。
   - 在 Pages 项目 **Settings → Variables and Secrets → Add** 中新增一条 Secret：`WEB3FORMS_KEY` = 你领到的 Key。
4. **设置管理口令（可选，用于命令行看私密留言与回复留言）**：
   - 同样在 Variables and Secrets 中新增 Secret：`ADMIN_TOKEN` = 一串自定义长口令。
   - 查全部留言（含私密与邮箱）：
     ```bash
     curl -H "X-Admin-Token: 你的口令" "https://ai4land.org/api/messages?admin=1"
     ```
   - 回复某条公开留言：
     ```bash
     curl -X PATCH -H "Content-Type: application/json" -H "X-Admin-Token: 你的口令" \
       -d '{"id":"msg_xxx","reply":"谢谢反馈，下一篇安排！"}' \
       "https://ai4land.org/api/messages"
     ```
5. 保存后在 Pages **Deployments** 里点一次 **Retry deployment**（或等下次 `git push` 自动重新部署），留言板和邮件通知即刻上线。

## 5. 开启邮箱周报订阅与每周自动发信（Resend 免费版 + GitHub Actions）

站点顶部导航栏「订阅」按钮与每篇文章末尾已内置邮件订阅表单，后端接口为 `functions/api/subscribe.js` 与 `functions/api/unsubscribe.js`，支持 RFC 8058 一键退订。

### 5.1 在 Resend 验证发信域名 `ai4land.org`
1. 登录 [resend.com](https://resend.com)（免费版每日 100 封、每月 3,000 封）。
2. 进入 **Domains → Add Domain**，填写 `ai4land.org`（区域选 Tokyo 或默认）。
3. Resend 支持 **Cloudflare 一键自动写入 DNS**（点一下授权即可自动补齐 DKIM 与 SPF 记录）；验证变绿后，即可用 `AI4LAND <digest@ai4land.org>` 发信。
4. 进入 **API Keys → Create API Key**，记下生成的 `re_...` 密钥。

### 5.2 配置 Cloudflare Pages Secrets
进入 **Workers & Pages → ai4land → Settings → Variables and Secrets**：
- 确认已绑定 KV `AI4LAND_MESSAGES`（订阅接口默认自动复用该 KV；如想独立存放，可另建并绑定 `AI4LAND_SUBSCRIBERS`）。
- 新增 Secret `RESEND_API_KEY` = 上一步拿到的 Resend API Key（配置后新读者订阅会立刻收到一封含一键退订链接的确认邮件）。
- 确认已设置 `ADMIN_TOKEN`（与留言板共用）。
- 可选变量 `DIGEST_FROM` = `AI4LAND <digest@ai4land.org>`。

### 5.3 配置 GitHub Actions 每周自动发周报
进入 GitHub 仓库 **Settings → Secrets and variables → Actions → New repository secret**，添加两条：
- `RESEND_API_KEY`
- `ADMIN_TOKEN`（与 Cloudflare Pages 里填的完全一致）

工作流位于 `.github/workflows/weekly-digest.yml`，默认每周一北京时间 08:30 自动检查过去 7 天的新文章：
- 当周无新文章时自动静默跳过；
- 有新文章时按订阅者当时在站内的语言偏好发送中文或英文周报，并在 KV 中记录已发文章 ID 避免重复发送。

也可以在本地或 GitHub Actions 页面手动演练和发测试邮件：
```bash
# 本地演练预览本周邮件内容（不发信）
node scripts/send-weekly-digest.mjs --dry-run

# 发一封测试周报到自己邮箱检查排版
RESEND_API_KEY=re_xxx node scripts/send-weekly-digest.mjs --test-to hanbonju@nju.edu.cn
```

## 日常更新文章

在 `src/content/blog/` 下新增 `.md` 文件，本地跑一遍 `npm run build` 确认无误后推送到 `main`，Cloudflare Pages 约 1 分钟内自动更新线上站点。
