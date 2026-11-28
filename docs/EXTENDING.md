# 扩展指南

OdysseyStoa 的个性化需求都建议写成**扩展**（extension），放在 `src/extensions/` 下，不改核心代码。

## 1. 新建扩展

```ts
// src/extensions/restaurant.ts
import { defineExtension } from './types'

export const restaurant = defineExtension({
  name: 'restaurant',
  listingFieldTypes: [ /* 见第 2 节 */ ],
  blocks: [ /* 见第 3 节 */ ],
  collections: [ /* 任意 Payload CollectionConfig */ ],
  plugins: [ /* 任意 Payload 插件，如 formBuilderPlugin() */ ],
})
```

在 `src/extensions/index.ts` 中启用：

```ts
export const extensions = [restaurant]
```

修改了 schema（新集合、新区块）后运行 `pnpm generate:types`；发版前按 [TECH-PLAN.md §6.2](./TECH-PLAN.md) 生成迁移。

## 2. 新字段类型

```ts
{
  type: 'priceRange',                              // 唯一 id，字母数字
  label: { en: 'Price range', zh: '价位' },          // 后台下拉框显示
  filterMode: 'equals',                            // 'equals' | 'contains' | 'none'
  hasOptions: false,                               // 是否使用「选项」
  parse: (raw, def) => /^\${1,4}$/.test(String(raw))
    ? { ok: true, value: raw }
    : { ok: false, error: 'must be $ to $$$$' },
  format: (value) => String(value),                // 前台展示文本
}
```

`parse` 负责校验并转换值；空值由框架统一处理（必填检查）。同名 `type` 会覆盖内置类型。

## 3. 新页面区块

1. 在扩展的 `blocks` 中加入 Payload `Block` 配置（slug 唯一）。
2. 在 `src/extensions/frontend.tsx` 注册前台组件：

```tsx
export const extensionBlockRenderers = {
  testimonials: ({ block }) => (
    <section className="section container">
      {(block.items as { quote: string; author?: string }[]).map((t, i) => (
        <blockquote key={i}>{t.quote} — {t.author}</blockquote>
      ))}
    </section>
  ),
}
```

## 4. 新主题

1. 元数据（后台可选）：扩展里 `themes: [{ id: 'atelier', label: { en: 'Atelier', zh: '工作室' } }]`。
2. 样式：在 CSS 中定义 `.theme-atelier { --bg: …; --accent: …; --font-heading: … }`。
3. 前台注册（可选覆盖组件）：

```tsx
export const extensionThemes = {
  atelier: { id: 'atelier', className: 'theme-atelier', components: { Header: AtelierHeader } },
}
```

可覆盖的组件：`Header`、`Footer`、`HomeFallback`、`Hero`、`Spotlight`、`ListingCard`、`ListingDetail`、`ContactButtons`（见 `src/themes/types.ts`）。每个组件都会收到 `ctx`（当前语言、站点设置、翻译函数 `ctx.t`、带语言前缀的链接 `ctx.href`）。前台文字请用 `ctx.t('key')`，不要写死英文。

主题还可以带 `stylesheets`（如 Google Fonts 链接），会在 `<head>` 里加载。

一个行业包里的几套主题可以共用组件，只换 CSS 变量（例子：咖啡包的 `roastery`、`harbour`、`cedar`，className 分别是 `pack-coffee theme-…`）。分店可以各选一个主题，访客切换分店时整站跟着换（见 [TECH-PLAN.md §9.8](./TECH-PLAN.md#98-分店多门店所有行业通用)）。组件里用 `ctx.branch`、`ctx.branches` 读当前分店；`ctx.site` 已经是合并了分店地址、电话、联系方式后的设置。

## 5. 新行业包

行业包是一类商家的整套默认配置，见 [TECH-PLAN.md §9.1](./TECH-PLAN.md#91-行业包vertical-pack)。

```ts
// src/packs/coffee/index.ts（简化版，完整的见仓库）
import { definePack } from '../types'
import { coffeeSeed } from './seed'          // 示例内容，格式同导出包（ContentBundle）

export const coffeePack = definePack({
  id: 'coffee',
  label: { en: 'Coffee shop', zh: '咖啡店' },
  description: { en: 'Menu, opening hours, events.', zh: '菜单、营业时间、活动。' },
  defaultTheme: 'roastery',               // 主题在 src/packs/frontend.tsx 注册组件
  themes: [{ id: 'roastery', label: { en: 'Roastery', zh: '烘焙坊' } }],
  suggestedLocales: ['zh-Hant', 'es'],
  messages: { en: { 'detail.interested': 'Want to try it? Ask us' } },   // 覆盖前台文案
  seed: coffeeSeed,
  seedMediaDir: 'public/packs/coffee',  // 示例内容引用的图片文件放这里（随 Docker 镜像发布）
  schemaOrg: { business: 'CafeOrCoffeeShop', listing: { menu: 'MenuItem' } },
  // extension: { listingFieldTypes: […], blocks: […] },   可选：本行业专用的字段类型、区块、集合
})
```

在 `src/packs/index.ts` 的 `packs` 里加入，部署时设置 `ODYSSEY_PACK=coffee`。

示例内容最简单的做法：在后台把演示站做好，`pnpm odyssey export`，把 `content.json` 整理成 `seed.ts`。

## 6. 原则

- 能用扩展做的不改核心；确实需要改核心的，优先把它改成一个新的扩展点。
- 扩展之间不要互相依赖内部实现。
- 扩展名、区块 slug、主题 id 重复会在启动时报错。
