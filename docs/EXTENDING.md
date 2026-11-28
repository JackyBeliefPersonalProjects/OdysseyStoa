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

可覆盖的组件：`Header`、`Footer`、`ListingCard`（见 `src/themes/types.ts`）。

## 5. 原则

- 能用扩展做的不改核心；确实需要改核心的，优先把它改成一个新的扩展点。
- 扩展之间不要互相依赖内部实现。
- 扩展名、区块 slug、主题 id 重复会在启动时报错。
