# 电子扫盲站

主站：https://qinghe-terminal.github.io/

基于 Astro 构建的静态知识教程网站。

## 本地开发

需要 Node.js 22.12 或以上版本。

```bash
npm install
npm run dev
```

## 构建与发布

```bash
npm run check
npm run build
```

构建结果输出至 `docs/`。将项目提交并推送至 GitHub，在仓库 Settings → Pages 中选择默认分支的 `/docs` 目录。

## 内容维护

- `src/content/tutorials/`：教程正文，每篇教程对应一个 Markdown 文件。
- `src/content/catalog.json`：知识专区、专题及教程目录。
- `src/content/announcements.json`：公告。
- `src/content/changelog.json`：更新日志。

修改内容后重新执行 `npm run build`，再提交更新。
