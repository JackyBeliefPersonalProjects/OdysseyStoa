# OdysseyStoa 技术方案

> 状态：**草案 v0.1**（2026-11-28）。对应仓库中的脚手架代码。

## 1. 结论：基于 Payload 3 起步（提议），不完全自研

| | Payload 3 起步 | 完全自研 |
| --- | --- | --- |
| 后台 UI、权限、草稿/版本、媒体处理 | 现成 | 需从零做，估计 3～6 个月 |
| SQLite / Postgres | 官方适配器 + 迁移 | 自选 ORM，自写迁移 |
| 与 Next.js 关系 | Payload 3 本身就是 Next.js 应用，前后台同一进程、同一镜像 | 自定 |
| 扩展 | Payload 插件 + 本项目的扩展层 | 完全自定，但都要自己写 |
| 风险 | 跟随 Payload 版本升级；后台风格受其约束 | 进度和质量风险大 |

Payload 是 MIT 协议，与本项目任一候选协议兼容。核心业务逻辑（自定义字段注册表、校验、主题、扩展组合）放在 `src/` 下与 Payload 解耦的模块里，将来即使要换底座，这部分也能复用。

## 2. 技术栈

- **Next.js 16**（App Router，`output: 'standalone'`）
- **Payload 3.94**（后台、REST/GraphQL API、Local API）
- **数据库**：SQLite（libSQL，默认）/ Postgres 16（`DATABASE_URL` 以 `postgres://` 开头时自动切换）
- **富文本**：Lexical
- **图片**：sharp，自动生成 thumbnail / card / hero 三档尺寸
- **邮件**：nodemailer（配置了 `SMTP_HOST` 才启用，否则打印到日志）
- **SEO**：`@payloadcms/plugin-seo` + Next.js Metadata API + `sitemap.ts` / `robots.ts`
- **后台语言**：英文、简体中文
- **包管理**：pnpm；Node 22+
- **测试**：Vitest（纯逻辑单测）

## 3. 目录结构

```
src/
  payload.config.ts        # Payload 配置入口：把核心 + 扩展组合起来
  odyssey.ts               # composeOdyssey()：合并内置功能与扩展
  access/                  # 访问控制（管理员 / 编辑 / 公开已发布）
  collections/             # Listings, ListingTypes, Categories, Pages, Inquiries, Media, Users
  globals/Site.ts          # 站点设置（MVP 单站点，用 Global）
  blocks/                  # 页面区块定义（Hero, Content, ListingGrid, CTA, ContactForm）
  listing-fields/          # 自定义字段：类型定义、内置类型、注册表、校验（与 Payload 无关，可单测）
  extensions/              # 扩展入口：index.ts（启用列表）、types.ts、example.ts、frontend.tsx
  themes/                  # 主题清单（manifest.ts）、主题解析（index.tsx）、共享组件
  components/              # 前台通用组件：区块渲染、条目网格、询盘表单、富文本
  lib/                     # 数据库适配器选择、邮件、通知、Payload 客户端、展示格式化
  migrations/sqlite|postgres/   # 两种数据库各自的迁移
  app/(frontend)/          # 前台路由：/ /[slug] /listings /listings/[slug]，询盘 server action
  app/(payload)/           # Payload 后台与 API（自动生成，不要手改）
docs/                      # PRD、技术方案、扩展指南
scripts/install.sh         # 一键安装
```

## 4. 数据模型

### 4.1 自定义字段：「定义存类型，值存 JSON」

- `ListingType.fields`：数组，每项 `{ name, label, type, required, filterable, showInCard, unit, helpText, options[] }`。
- `Listing.attributes`：JSON 列，键为字段 `name`。
- 校验：`Listing.attributes` 字段的 `validate` 读取所属 ListingType 的字段定义，用 `validateListingData()` 逐个校验；`beforeChange` 钩子再写入清洗后的值（如 `"3"` → `3`，去掉未定义的键）。草稿保存时 Payload 默认跳过校验。
- 查询：Payload 支持 JSON 路径查询，如 `where: { 'attributes.style': { equals: 'modern' } }`。数字、文本、单选、是/否在 SQLite 和 Postgres 上都已实测通过。多选（数组）在 Payload 3.94 中两种数据库要用不同操作符（SQLite 用 `contains`，Postgres 用 `equals`，Postgres 的 `contains` 目前会生成错误的 jsonpath），已封装在 `src/lib/attribute-query.ts`。
- 命名：JSON 列叫 `attributes` 而不是 `data`，因为 Payload 的 Postgres 查询里关联子查询也有个 `data` 别名，同名会报「column reference is ambiguous」。
- **为什么不动态建表/建集合**：Payload 的集合在启动时确定，运行时改 schema 需要重启和迁移，不适合商家在后台随手改字段。JSON 方案零迁移，代价是复杂数值范围查询和索引较弱，条目量在万级以内不是问题。将来若需要，可以对热门字段加生成列/表达式索引。

### 4.2 集合一览

| slug | 说明 | 公开读取 | 写入 |
| --- | --- | --- | --- |
| `listings` | 条目，草稿/版本 | 仅已发布 | 登录用户 |
| `listing-types` | 条目类型 + 字段定义 | 是 | 管理员 |
| `categories` | 分类（可嵌套） | 是 | 登录用户 |
| `pages` | 区块页面，草稿/版本 | 仅已发布 | 登录用户 |
| `inquiries` | 询盘 | 否 | 仅通过前台 server action（服务端 overrideAccess）或登录用户 |
| `media` | 图片 | 是 | 登录用户 |
| `users` | 管理员 / 编辑 | 自己 | 管理员 |
| global `site` | 站点设置 | 是 | 管理员 |

### 4.3 为什么 Site 先做成 Global

MVP 是单站点，Global 最简单（后台一个设置页）。将来做多站点时，用官方 `@payloadcms/plugin-multi-tenant`：新建 `sites` 集合承接这些字段，其他集合加 `site` 关联，前台按域名解析站点。届时写一个迁移把 Global 数据搬过去即可。

## 5. 扩展机制（为后续个性化需求预留）

所有个性化需求优先通过**扩展**实现，不改核心文件，方便以后升级合并上游。

```ts
// src/extensions/types.ts
interface OdysseyExtension {
  name: string
  listingFieldTypes?: ListingFieldType[]  // 新字段类型（自动出现在类型下拉框）
  blocks?: Block[]                         // 新页面区块
  collections?: CollectionConfig[]         // 新集合（如 Testimonials）
  globals?: GlobalConfig[]
  themes?: ThemeManifest[]                 // 新主题（元数据）
  plugins?: Plugin[]                       // 任意 Payload 插件
}
```

- 启用：在 `src/extensions/index.ts` 的数组里加一项。
- 前台渲染：扩展区块的组件、扩展主题的组件注册在 `src/extensions/frontend.tsx`。
- 冲突检查：重复的扩展名、区块 slug、主题 id 会在启动时直接报错。
- 字段类型可覆盖内置类型（后注册者生效）。
- 主题 = CSS 变量（`className`）+ 可选的组件覆盖（Header / Footer / ListingCard）。

详见 [EXTENDING.md](./EXTENDING.md)。

## 6. 部署

### 6.1 Docker 一键安装

```bash
git clone https://github.com/JackyBeliefPersonalProjects/OdysseyStoa.git
cd OdysseyStoa
./scripts/install.sh              # SQLite
./scripts/install.sh --postgres   # Postgres
```

- 镜像：Next.js standalone 输出，`node:22-bookworm-slim`，非 root 运行。
- 数据卷：`/app/data`（SQLite 文件）、`/app/media`（上传文件）、Postgres 另有 `odysseystoa-pg`。
- **迁移自动执行**：生产环境启动时 Payload 运行 `prodMigrations`（见 `src/lib/db.ts`），升级只需 `git pull && docker compose up -d --build`。
- 安装脚本会生成随机 `PAYLOAD_SECRET`。
- HTTPS：放在 Caddy / Nginx / Cloudflare 后面（后续可在 compose 里加一个可选的 Caddy 服务）。

### 6.2 开发流程

```bash
pnpm install
cp .env.example .env
pnpm dev                 # 开发时 Payload 自动 push schema，不需要迁移
```

改了集合/字段后，发版前为**两种数据库**各生成一次迁移：

```bash
pnpm migrate:create <name>                                  # SQLite
DATABASE_URL=postgres://... pnpm migrate:create <name>      # Postgres
pnpm generate:types
```

## 7. 安全与质量

- 询盘 REST 接口不对公众开放，只能经前台 server action 提交；蜜罐 + 最短填写时间过滤机器人。后续加 Turnstile 和频率限制。
- 草稿只对登录用户可见；前台所有查询 `overrideAccess: false`。
- 第一个注册的用户自动成为管理员，之后只有管理员能建账号、改角色。
- 生产环境缺少 `PAYLOAD_SECRET` 直接启动失败。
- 询盘邮件失败不会影响入库（`notifyNewInquiry` 吞掉异常并记录日志）。

## 8. 已知限制与下一步

1. ~~`Listing.attributes` 是 JSON 输入框~~ 已改为表单编辑器（阶段 0）。
2. ~~前台文案英文硬编码~~ 已支持多语言（阶段 0）。
3. 草稿预览（Live Preview）尚未接入。
4. 尚未发布预构建镜像；计划用 GitHub Actions 推送到 GHCR，届时安装不需要本地构建。
5. 还没有 CI；建议加 typecheck + lint + test + docker build。

## 9. 多行业套餐地基（阶段 0）

### 9.1 行业包（vertical pack）

一份代码，每个客户一个独立实例。实例用环境变量 `ODYSSEY_PACK` 选行业包（`src/packs/<id>/`），行业包决定：

- 默认主题和可选主题（主题可以整体替换布局组件，见 9.3）；
- 首次启动时导入的示例内容（`seed`，格式就是导出包，见 9.5）；
- 行业专用文案（覆盖或补充 `src/i18n/messages`）；
- schema.org 类型（如 `CafeOrCoffeeShop`、`HealthAndBeautyBusiness`），用于结构化数据；
- 可选的扩展（字段类型、区块、集合）。

**数据库 schema 是所有行业包的并集**，所以切换行业包不需要迁移，各行业只是默认值和内容不同。新增行业包：复制 `src/packs/general`，在 `src/packs/index.ts` 注册。

### 9.2 多语言

- 支持的语言在代码里固定（`src/i18n/config.ts`：en、zh-Hant、zh-Hans、es、ko、ru），因为它们是数据库列的一部分；新增语言需要迁移。
- 主语言由 `DEFAULT_LOCALE` 决定，使用无前缀 URL；其他启用的语言在后台「Site → Languages」里勾选，URL 为 `/es/…`、`/zh-hant/…`。
- `src/proxy.ts` 把无前缀路径改写到内部段 `/default/…`；`/<主语言>/…` 301/307 跳回无前缀地址。
- 内容字段大多设为 localized。某语言还没翻译的页面先用主语言内容兜底显示，但输出 `noindex`，也不进站点地图，避免搜索引擎把它当成重复内容。
- 自定义字段：类型定义里勾「每种语言不同」（translatable）的字段，其值按语言存在 `localizedAttributes`，其余共用 `attributes`。

### 9.3 主题 v2

主题 = CSS 变量类名 + 可选的整页组件替换。可替换：`Header`、`Footer`、`HomeFallback`、`Hero`、`Spotlight`、`ListingCard`、`ListingDetail`、`ContactButtons`（`src/themes/types.ts`）。查找顺序：扩展主题 → 行业包主题 → 内置主题；没替换的组件用 `src/themes/shared/`。

### 9.4 头条区与联系方式

- `Spotlights` 集合：关联条目或自定义标题/图片，角标、排序、起止时间；页面区块 `spotlight` 选择展示方式（主题决定 / 轮播 / 卡片 / 横幅），可用「精选」条目补位。
- `Site → Contact` 的联系方式列表：WhatsApp、Telegram、微信（显示 ID + 二维码，可复制）、LINE、电话、短信、邮箱、各社交平台、地图等，每条可选显示在页头、页脚、条目详情。只是展示联系方式和链接，不接入任何商业消息接口。

### 9.5 导出、导入、备份

- 导出包格式 `odysseystoa-content` v1（`src/portability/types.ts`）：所有集合（不含账号和 Payload 内部表）、所有语言、全局设置；`.ostoa` 文件是 tar.gz，含 `content.json` 和 `media/`。
- 询盘含访客个人信息，只有加 `--private` 才导出，并且必须加密（AES-256-GCM，scrypt 派生密钥，文件 `.ostoa.enc`）。
- 导入通过 Payload 本地 API 写入，因此 SQLite ↔ Postgres 互通；关联 id 重新映射，引用后创建文档的关系做第二遍补齐。已验证 SQLite 导出 → Postgres 导入 → 再导出，内容一致。
- 定时备份见 `.env.example` 的 `BACKUP_*`：本地保留 N 份，可选上传到任何 S3 兼容存储。
- 命令行：`pnpm odyssey export|import|seed|backup|packs`；管理员 API：`/api/odyssey/export`、`/api/odyssey/import`、`/api/odyssey/seed`。
- 包格式升级时，在 `src/portability/import.ts` 的 `upgrade()` 里兼容旧版本。

### 9.6 迁移重置

阶段 0 把迁移重新生成为一份初始迁移（`src/migrations/*/20261128_18244*_initial`）。之前用 PR #1 版本建的本地数据库需要删掉重建（Docker：`docker compose down -v` 后重新 `up`），首次启动会自动导入示例内容。

### 9.7 咖啡店行业包（阶段 1）

- `ODYSSEY_PACK=coffee`：三种条目类型（咖啡豆：烘焙度、处理法、风味、产地、烘焙日期；周边/公仔：系列、限量数、正版授权；饮品：冷热、奶类、季节限定），六个分类，示例店铺「Jacky & Cindy Coffee」（虚构，三语，纽约、香港、温哥华三家分店），示例插图在 `public/packs/coffee/`，生成脚本在 `scripts/pack-art/coffee/`。
- 三套主题共用一套版式（`src/packs/coffee/theme/`，颜色字体都是 `coffee.css` 里的变量）：「烘焙坊」（纽约，暖色牛皮纸）、「港夜」（香港，深夜霓虹、胶片颗粒、竖排招牌字）、「雪松」（温哥华，雾绿、山林剪影）。版式：顶部营业状态条、分栏首屏、卡片上的价格/烘焙度/风味标签、头条区（第一条大图 + 其余小卡，限时商品显示倒计时）、深色页脚含营业时间。
- 为此加到核心、所有行业都能用的能力：条目的「已售罄」开关（结构化数据输出 OutOfStock）、头条倒计时、「到店信息」区块（地址、按商家时区计算的「营业中」、每周营业时间、导航）、货币单位（如 USD）的价格按访客语言格式化。
- 迁移 `*_coffee_pack` 只新增表和列，阶段 0 的数据库直接升级，不需要重置。
- 时间相关的文字（营业中、倒计时）只在浏览器里渲染，避免缓存页面显示过期时间。
- 头条区条目多时（侧栏 3 条以上，或通用主题的「轮播」样式）每 5–6 秒平滑滚到下一条（`src/components/AutoScroll.tsx`）：鼠标悬停、聚焦、触摸或不在屏幕内时暂停，有圆点和暂停按钮；访客系统设置了「减少动态效果」时不自动滚动；不开 JavaScript 时就是普通可滑动列表。

### 9.9 红娘 / 交友行业包

- `ODYSSEY_PACK=matchmaking`：比咖啡包更简单，只有纽约一个地址，不用分店、没有价格。一种条目类型「会员」（年龄、身高、体重、三围、种族、肤色、语言、本人同意公开），另有可选的视频上传。「本人同意公开」只给后台记录，前台不显示；后台编辑会员时隐藏「类型」「分类」「仅在这些分店」，类型自动设为「会员」。示例服务「Uptown Hearts」（虚构，三语），12 位女士、3 位红娘，全部是虚构成年人；头像是程序绘制的风格化插画，带 “Sample · Illustration” 标记（`public/packs/matchmaking/`，生成脚本 `scripts/pack-art/matchmaking/placeholders.ts`）。
- 两套主题共用一套版式（`src/packs/matchmaking/theme/`）：「丝绒夜」（奢华夜店，黑金、Art Deco 线条）和「烛光」（暖色，玫瑰与琥珀、柔光、斜体衬线）。在后台「站点设置 → 主题」切换。前台没有切换按钮；演示时可以用预览网址分别打开两套主题：`/?theme=velvet`、`/?theme=candlelight`（只对当前浏览器生效，之后整站都用这套主题，`/?theme=` 恢复后台设定；只接受本行业包自己的主题；`.env` 里 `THEME_PREVIEW=false` 关闭）。
- 18+ 入口：访客第一次打开任何页面都会看到全屏确认（自我声明，记在 cookie `ostoa_adult` 里一年）；用表单提交，不开 JavaScript 也能用；页面内容仍在 HTML 里，不影响 SEO；入口页上可以切换语言。
- 只限成年人：任何带 `age` 自定义字段的条目，年龄小于 18 时后台无法保存（`src/packs/matchmaking/adults-only.ts`，包装 Listings 自定义字段的校验，不改数据库结构，不需要迁移）。
- 「已售罄」开关在这个包里显示为「已在交往中」。会员详情页有安全提示（经红娘引介、初次见面在公共场所），页脚固定显示「仅限 18 岁以上 · 免费 · 经本人同意公开 · 公共场所见面」。
- 上线前请纽约律师审阅（见总体方案）。

### 9.8 分店（多门店，所有行业通用）

- `branches` 集合：每家分店有名称、slug、主题、首屏标题/介绍/图片、地址与营业时间（含时区）、电话、邮箱、联系方式。没建分店时网站和以前一样。
- 当前分店：`src/proxy.ts` 按 `/locations/<slug>`、`?branch=<slug>`（写入 cookie `ostoa_branch` 后跳回干净地址）或 cookie 决定，用请求头 `x-ostoa-branch` 传给页面；默认是排序第一的分店。
- `siteAtBranch` 把分店的主题、地址、时区、电话、联系方式盖到站点设置上，所以页头、页脚、到店信息、结构化数据不用改就跟着分店走；切换分店即切换整站主题。
- 条目和头条有「仅在这些分店」字段，留空即所有分店都有；列表、头条按当前分店过滤，详情页显示「仅限分店」。
- 新页面：`/locations`（分店列表，含营业中状态）和 `/locations/<slug>`（独立 URL、标题、LocalBusiness 结构化数据，进 sitemap，便于本地 SEO）。页头有分店切换下拉菜单，「到店信息」区块列出其他分店。
- 价格目前所有分店统一用一种货币（示例为 USD）；按分店换货币是后续项。
- 迁移 `*_branches` 只新增表和列，旧数据库直接升级。
