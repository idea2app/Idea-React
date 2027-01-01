---
name: bootstrap-design
description: 为 Bootstrap 6 项目规划场景化网页视觉风格与版面骨架时使用，包括营销官网、SaaS 落地页、后台看板、博客、长文档和高个性品牌站；最终代码必须配合官方 bootstrap-component 与 bootstrap-color-system Skills。
---

# Bootstrap 6 场景化设计

本 Skill 负责把产品需求转化为可执行的 Style DNA 与 Layout Blueprint，不负责复制模板源码，也不负责发明 Bootstrap API。先判定页面职责，再读取相应参考规范。

## 路由

| 用户目标                                     | 必须读取                                                   |
| -------------------------------------------- | ---------------------------------------------------------- |
| 公司官网、营销页、产品介绍、获客或注册落地页 | [layout-landing.md][1] 与 [tokens-presets.md][2]           |
| SaaS、管理系统、运营后台、数据看板           | [layout-dashboard.md][3] 与 [tokens-presets.md][2]         |
| 博客、新闻、长文、帮助中心或阅读型文档       | [layout-editorial.md][4] 与 [tokens-presets.md][2]         |
| 强品牌表达、编辑风、粗野主义或用户指定主题   | [tokens-presets.md][2]，并按页面主要任务再读取对应布局规范 |

目标横跨多类页面时，以主要任务确定骨架，其余页面作为次级分支；不要把营销页、后台和文章页拼成同一张通用模板。高个性只改变选定的色彩、字体、材质和节奏，不替代信息架构。

## 工作流程

1. 从需求中确定业务场景、主要受众、页面首要动作、内容密度、品牌性格及明暗模式要求。
2. 按路由读取整份布局规范与配色预设，选定一个主风格。只有明确需要时才增加次级强调色；不要混搭互相冲突的表面材质。
3. 先输出 Style DNA：情绪与品牌关键词、色彩角色、字体对比、圆角/边线/阴影、图像处理方式，以及明确的反同质化约束。
4. 再输出 Layout Blueprint：从页面顶部到页尾逐段说明内容职责、主次层级、对齐关系、信息密度和窄屏时的重排意图。版面描述使用自然语言，不写 Bootstrap 类名。
5. 标明待实现的组件语义和颜色角色，不在此阶段猜测标签、断点或 Bootstrap 类名。具体标签与响应式前缀交由 Bootstrap 6 官方 Skill 实现。

## 实现约束

- 最终代码阶段必须配合官方 `bootstrap-component` 与 `bootstrap-color-system` Skills：前者负责组件、标签与响应式实现，后者负责语义色、状态色和对比度核验。
- 先读取并遵循这两个 Skill 的实际 API；若其中任一 Skill 不可用，只交付设计规范，不猜写最终 Bootstrap 代码。
- 颜色只用 Bootstrap 6 的 `--bs-*` CSS 自定义属性表达；主题种子使用 `oklch()`。按需覆写 `:root`，组件局部换肤则将相同语义变量限制在对应区域。
- 把页面结构、组件职责、色彩主题和明暗模式视为可组合的独立决策；不要因选择一种颜色而改变布局，不要用渐变、透明叠层或阴影代替主题模式。
- 不复制来源模板的类名、脚本属性或源码；不输出任何旧版 Bootstrap 语法。布局一律用自然语言说明，具体标签与响应式前缀交由 Bootstrap 6 官方 Skill 实现。
- 选择预设后仍需通过色彩 Skill 检查文字、控件、边线和状态提示的对比度；预设中的数值是设计种子，不是免检的无障碍结论。

## 推荐输出

```text
Style DNA
- 风格与情绪：
- 色彩角色与预设：
- 字体与字号对比：
- 表面质感、圆角、边线与阴影：
- 必须保留：
- 禁止出现：

Layout Blueprint
1. 页面区域与职责
2. 桌面端的主次关系
3. 窄屏重排与内容优先级
4. 交互组件清单（交由官方组件 Skill 实现）
5. 色彩与对比度核验点（交由官方色彩 Skill 实现）
```

[1]: ./references/layout-landing.md
[2]: ./references/tokens-presets.md
[3]: ./references/layout-dashboard.md
[4]: ./references/layout-editorial.md
