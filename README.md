# AI4LAND (`ai4land.org`)

地球科学、土地系统科学与可复现 AI 科研工作流开源站点，基于 [Astro](https://astro.build) 构建，托管于 GitHub + Cloudflare Pages。

- 正式域名：`https://ai4land.org`（`ai4land.com` 301 重定向至主站）
- 代码与脱敏工具包：`open-source-kits/`
- 文章目录：`src/content/blog/`

## 本地开发

需要 Node.js 20+：

```sh
npm install
npm run dev
```

打开终端提示的本地地址（默认 `http://localhost:4321`）。

## 生产构建与部署

```sh
npm run build
```

推送到 GitHub `main` 分支后，Cloudflare Pages 自动执行 `npm run build` 并发布 `dist/`。详细绑定步骤见 [DEPLOY.md](./DEPLOY.md)。
