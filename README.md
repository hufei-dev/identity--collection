# 庄园收号图鉴

面向第五人格玩家的本地收号图制作工具。图鉴内置 24 条演示皮肤、8 个角色和本地占位插画。项目为同人演示，收号清单中的演示名称仅用于体验流程。

## 环境和依赖

- Node.js 22.x（项目含 `.nvmrc`）及随 Node 附带的 npm。微信构建工具的旧版 PostCSS 依赖使用 Node.js 24 已移除的 API，请使用 Node.js 22。
- uni-app Vue 2 编译工具链、Vue 2.6.14 与对应版本模板编译器。应用使用 Options API 和 JavaScript。
- 小程序预览需要微信开发者工具。通过 HBuilderX 运行时，请安装或更新其 uni-app 编译插件。

## 命令行运行

```bash
git clone https://github.com/hufei-dev/identity--collection.git
cd identity--collection
nvm use
npm ci
npm test
npm run dev:h5
```

按终端提示访问 H5。构建正式产物使用以下命令。

```bash
npm run build:h5           # dist/build/h5
npm run build:mp-weixin    # dist/build/mp-weixin
npm run dev:mp-weixin      # 监听编译，输出到 dist/dev/mp-weixin
```

将 H5 产物部署至站点根路径。用微信开发者工具导入对应的小程序输出目录。仓库使用游客 AppID 便于编译，进行真机调试或发布前，请将 `src/manifest.json` 中的 `mp-weixin.appid` 改为自己的微信小程序 AppID，然后重新构建。发布前在微信公众平台填写使用相册保存功能的隐私保护指引。

## HBuilderX 导入运行

1. 用 Node.js 22 执行 `npm ci`。如需同时管理多个 Node 版本，把 Node.js 22 的路径配置到 HBuilderX 终端或运行环境。
2. 在 HBuilderX 中选择 **文件 → 导入 → 从本地目录导入**，选择仓库根目录。项目采用 uni-app CLI 目录结构，应用入口及 `manifest.json` 在 `src/` 下。
3. H5 选择 **运行 → 运行到浏览器**。微信选择 **运行 → 运行到小程序模拟器 → 微信开发者工具**。首次运行时配置微信开发者工具路径，并在其 **设置 → 安全设置** 开启服务端口。
4. 可以直接在 HBuilderX 的终端运行上述 npm 命令。微信构建完成后也可手动导入对应输出目录。

## 操作流程

1. 在首页选择暗黑庄园、复古羊皮纸、简约粉色或简约白色模板。
2. 在图鉴按求生者或监管者、角色、品质和关键词选肤。选择可以跨筛选条件累积，单张收号图最多 24 款。
3. 回到编辑器填写预算及备注，切换必带和选带，上下移动或移除皮肤。草稿自动存储。
4. 生成预览后点击图片可放大，或导出 1200 px 宽的 PNG。H5 通过浏览器下载，微信通过相册权限保存。微信拒绝授权后可从预览尝试长按保存。
5. 筛选助手可以切换草稿、复制筛选文字，再在官方藏宝阁手动查找。H5 可直接打开官网。微信小程序的网页跳转受业务域名约束，当前版本提供复制官方地址并在系统浏览器打开的入口。项目没有调用交易接口。
6. 在「我的」查看和删除草稿、收藏和制作记录。历史记录保留最近 40 次导出，可打开为新草稿。数据通过本地缓存保留，清除站点或小程序缓存会移除这些记录。

## 替换演示素材

| 路径 | 用途 |
| --- | --- |
| `src/data/skins.json` | 皮肤 ID、名称、角色、阵营、品质和本地图片路径 |
| `src/data/templates.json` | 模板名称、封面和海报配色 |
| `src/static/covers/` | 本地原创占位插画 |
| `src/components/` | 底部导航、皮肤卡片和草稿列表行 |
| `src/lib/` | 选肤、预算、存储和海报绘图逻辑 |

替换皮肤图片时放入 `src/static/`，并更新 JSON 中的 `image`。尽量保留已使用的皮肤和模板 ID，方便现有草稿继续引用。替换演示名称和图片后，也应同步调整页面及导出图中的演示提示。
