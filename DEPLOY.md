# 合作部署指南（给「只管设计与内容」的你）

这份说明配合仓库里的代码使用：**你负责点网页、填域名、写文章；我（或 Cursor 里的助手）负责改代码与排错。**

---

## 你需要准备的账号（都是免费起步）

1. **GitHub** — 存放网站源码（像网盘 + 版本记录）。
2. **Vercel** — 自动把 GitHub 里的代码变成线上网站。
3. **Cloudflare** — 管理你的域名解析（把 `你的名字.com` 指到 Vercel）。

若还没有域名：可在 Cloudflare 或其它注册商购买，再把域名接到 Cloudflare（按注册商说明改「Nameserver」到 Cloudflare 给你的两条地址）。

---

## 第一次上线：按顺序做

### A. 把代码放到 GitHub

1. 在 GitHub 网页上：**New repository**，起个名字（例如 `hanbo-blog`），可以选 Public。
2. 在你自己的电脑上（或让我在本机执行）：在项目文件夹 `hanbo-blog` 里初始化 git、添加远程仓库、`push`。  
   - 若你完全不想碰命令行：用 **GitHub Desktop** 拖拽这个文件夹并发布，也可以。

### B. 用 Vercel 连接 GitHub

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录。
2. **Add New → Project**，选中你的 `hanbo-blog` 仓库。
3. Framework Preset 选 **Astro**（一般会自动识别），直接 **Deploy**。
4. 部署成功后你会得到一个地址，例如 `https://hanbo-blog-xxx.vercel.app`，先打开看看能否访问。

### C. 绑定自己的域名（在 Cloudflare）

1. 在 **Vercel** 打开该项目 → **Settings → Domains**，输入你的域名（如 `blog.你的域名.com` 或根域名），按提示添加。
2. Vercel 会告诉你需要添加 **哪一条 DNS 记录**（常见是 CNAME 指向 `cname.vercel-dns.com` 或类似）。
3. 打开 **Cloudflare** → 你的域名 → **DNS → Records**，按 Vercel 显示的内容 **逐条添加**（类型、名称、目标要一致）。
4. 等待几分钟到几十分钟，再回到 Vercel 看域名是否显示 **Valid**。证书（HTTPS）一般由 Vercel 自动处理。

### D. 部署后要改的两处（可让我代改）

域名生效后，把下面改成你的 **真实站点地址**（浏览器地址栏里看到的那一个，带 `https://`）：

- 文件 `astro.config.mjs` 里的 `site: '...'`
- 可选：`src/consts.ts` 里的站点标题和一句话介绍

改完后 **push 到 GitHub**，Vercel 会自动重新部署。

---

## 你以后怎么发文章？

- 文章在文件夹：`src/content/blog/`
- 新建一个 `.md` 文件，复制现有文章顶部的 **frontmatter**（`---` 里的标题、日期等），改正文即可。
- 保存 → 提交到 GitHub → 等 Vercel 自动发布。

图片：放在 `public/` 里，在 Markdown 里用 `/图片名.png` 引用。

---

## 分工小结

| 你 | 我 / 助手 |
|----|-----------|
| 注册账号、买域名、在网页上点部署与 DNS | 初始化项目、改配置、修构建错误、写复杂 frontmatter |
| 写 Markdown、定视觉风格方向 | 可按你的设计调 CSS、组件（需要时再说） |

遇到问题把 **Vercel 部署日志里的报错** 或 **截图** 发给我即可。
