# bcdidit67-blognav

个人主页与网址导航，基于 [M3E Web Components](https://github.com/matraic/m3e)，适配 GitHub Pages。没有后台，不调用访客统计接口。

## 本地使用与发布

直接用浏览器打开 `index.html` 即可预览。无需安装 Node.js。把仓库根目录的内容提交到原网站仓库的 Pages 发布分支即可；保留 `CNAME`（bcdidit67.loc.cc）和 `.nojekyll`，不要上传 `node_modules/`。

### 常改的地方

- `index.html`：个人简介、社交链接、DroidSMB 介绍和版本。哔哩哔哩和酷安按钮通过 UID 直达个人主页，改昵称不需要改链接。
- `sites.js`：`sections` 是分类网址。数组每行是 `[名称, 网址, 简介, 可选图标名, 可选操作]`，`gh:` 是 GitHub 前缀。操作可填 `release`（显示发布页）、`recommended`（站长推荐并显示发布页）。更改 `shortcuts` 可调整首页六个快捷入口。
- `posts.js`：博客文章，最新一篇排在最前面。`slug` 决定 `#/blog/<slug>` 链接；`image` 对应 `art/` 下的同名 JPG；`summary` 同时用作卡片摘要和文章导语；`body` 里字符串是普通段落，`{log: '…'}` 是终端样式的文字块；`caption` 可选。
- `avatar.png`：正方形头像。网站在 HTTP(S) 下自动取色，直接打开本地文件时使用预存的默认蓝色。`personalize.js` 可调整色板和终端彩蛋。
- `art/horizon.svg` 是首页的城市天际线插画，通过 `prefers-color-scheme` 响应网站的明暗模式。`style.css` 控制排版和插画边缘的渐隐方向。图标来源和授权见 `art/credits.txt`。

### 功能与隐私

- `#/` 首页、`#/nav` 网址导航、`#/nav/t2` T2 Linux、`#/projects` 项目、`#/blog` 博客和 `#/blog/<slug>` 文章详情。没有文章时博客显示「没有」的空文件夹。按 `/` 搜索，连续点头像五次进入模拟终端。终端只响应预设命令，不执行系统指令。
- 默认在站内筛选。选择网络搜索引擎并提交时才将关键词传给相应网站。收藏、布局和外观均保存在当前浏览器的本地存储，不跨域同步。可在「导航 → 导航选项」导出和合并导入 JSON；清除浏览器数据前请先导出。

### 仅在更新组件、图标集或字体依赖时需要

使用 Node.js 22+ 执行 `npm ci`、`npm run build`，再一并提交 `vendor/` 和依赖锁文件。页面、网址和样式的日常修改不需要重新构建。依赖和字体许可见 `vendor/licenses.txt`。
