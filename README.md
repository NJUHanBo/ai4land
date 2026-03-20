# 韩博的个人网站（博客源码）

基于 [Astro](https://astro.build) 的博客模板，Markdown 写文章，部署在 Vercel。

## 你只需要看这一份

**[DEPLOY.md](./DEPLOY.md)** — 和助手分工、GitHub / Vercel / Cloudflare 怎么点。

## 本地预览（可选）

需要本机已安装 Node.js 22+。

```sh
npm install
npm run dev
```

浏览器打开终端里提示的地址（一般是 `http://localhost:4321`）。

## 改站点名与域名

- 标题与一句话介绍：`src/consts.ts`
- 正式域名（RSS、站点地图）：`astro.config.mjs` 里的 `site`

## 文章放哪

`src/content/blog/` 下新建 `.md`，参考现有文件的 `---` 头部。
