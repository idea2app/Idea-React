# Bootstrap 6 色彩与形态预设

以下六套预设把 [Bootswatch][1] 的 Lux、Journal、Brite、Zephyr、Flatly 变量，以及 [Tabler][2]、[Volt][3] 和 [AdminKit][4] 的后台色彩、字体、圆角和阴影特征转译为 OKLCH 种子。数值是对上游色值的近似感知转换与场景化整理，不是逐像素复刻。

变量名对应 Bootstrap 6 的原生色彩角色：主题色使用 `*-base`、`*-fg`、`*-bg`、`*-border` 与 `*-contrast`；页面层级使用 `--bs-bg-*` 和 `--bs-fg-*`。每个色彩模式都应定义完整的背景、前景和主题角色，不能只替换主色。

每次只选一套作为基线。将选中的 `:root` 变量块放在 Bootstrap 样式之后；不要把多个完整预设依次叠加。配色与形态可独立替换，但保留语义角色。所有文本、交互状态和色面组合仍须做对比度检查。

## 奢华杂志风

**Style DNA：** 黑墨、骨白与克制的黄铜色；标题用高对比衬线体，正文留出呼吸感。灵感来自 Lux 的近黑中性色、编辑式标题层次，以及 Volt 暖金色点缀。

**必须保留：** 细边线、接近直角的微小圆角、标题与正文显著的字号差、少量金色作为引导而非大面积底色。

**禁止出现：** 大面积金属渐变、玻璃质感、发光描边、紫蓝渐变，以及把每张内容卡片都做成浮起的厚重面板。

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(66% 0.09 77);
    --bs-primary-fg: oklch(43% 0.055 65);
    --bs-primary-fg-emphasis: oklch(34% 0.05 65);
    --bs-primary-bg: oklch(66% 0.09 77);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 10%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 20%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(18% 0.01 70);
    --bs-secondary-base: oklch(54% 0.07 78);
    --bs-secondary-fg: oklch(42% 0.055 70);
    --bs-secondary-fg-emphasis: oklch(32% 0.045 70);
    --bs-secondary-bg: oklch(54% 0.07 78);
    --bs-secondary-bg-subtle: color-mix(in oklch, var(--bs-secondary-base) 9%, var(--bs-bg-body));
    --bs-secondary-bg-muted: color-mix(in oklch, var(--bs-secondary-base) 18%, var(--bs-bg-body));
    --bs-secondary-border: color-mix(in oklch, var(--bs-secondary-base) 45%, var(--bs-bg-body));
    --bs-secondary-focus-ring: color-mix(in oklch, var(--bs-secondary-base) 50%, var(--bs-bg-body));
    --bs-secondary-contrast: oklch(18% 0.01 70);
    --bs-bg-body: oklch(96% 0.018 83);
    --bs-bg-1: oklch(99% 0.008 88);
    --bs-bg-2: oklch(92% 0.022 82);
    --bs-bg-3: oklch(88% 0.025 78);
    --bs-fg-body: oklch(25% 0.012 70);
    --bs-fg-1: oklch(34% 0.012 70);
    --bs-fg-2: oklch(42% 0.018 70);
    --bs-fg-3: oklch(48% 0.02 70);
    --bs-border-color: oklch(85% 0.025 78);
    --bs-link-color: oklch(43% 0.055 65);
    --bs-link-hover-color: oklch(34% 0.05 65);
    --bs-body-font-family: 'DM Sans', Arial, sans-serif;
    --bs-radius-5: 0.125rem;
    --bs-radius-7: 0.125rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 2px oklch(25% 0.012 70 / 0.06);
}
```

## 新粗野主义

**Style DNA：** 来自 Brite 的酸橙主色与黑白硬对比；构图直接、轮廓可见、强调块像印刷色块。字体用厚重无衬线，短标题比说明文案更抢眼。

**必须保留：** 方正或近方正的边角、至少 2px 的深色边线、明确的实色投影、酸橙只用于少数焦点，以及黑字覆盖亮色块的可读性。

**禁止出现：** 柔和毛玻璃、低对比灰线、渐变、紫蓝科技光、过度圆润的药丸形表面和没有信息职责的装饰卡片。

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(84.4% 0.205 129);
    --bs-primary-fg: oklch(36% 0.13 130);
    --bs-primary-fg-emphasis: oklch(28% 0.11 130);
    --bs-primary-bg: oklch(84.4% 0.205 129);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 12%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 24%, var(--bs-bg-body));
    --bs-primary-border: oklch(17.3% 0 90);
    --bs-primary-focus-ring: oklch(55% 0.16 130);
    --bs-primary-contrast: oklch(17.3% 0 90);
    --bs-secondary-base: oklch(17.3% 0 90);
    --bs-secondary-fg: oklch(17.3% 0 90);
    --bs-secondary-fg-emphasis: oklch(8% 0 0);
    --bs-secondary-bg: oklch(17.3% 0 90);
    --bs-secondary-bg-subtle: oklch(100% 0 0);
    --bs-secondary-bg-muted: oklch(92% 0.01 100);
    --bs-secondary-border: oklch(17.3% 0 90);
    --bs-secondary-focus-ring: oklch(42% 0.02 0);
    --bs-secondary-contrast: oklch(100% 0 0);
    --bs-bg-body: oklch(99.6% 0.009 100);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(93% 0.02 130);
    --bs-bg-3: oklch(88% 0.04 130);
    --bs-fg-body: oklch(17.3% 0 90);
    --bs-fg-1: oklch(17.3% 0 90);
    --bs-fg-2: oklch(36% 0 0);
    --bs-fg-3: oklch(44% 0 0);
    --bs-border-color: oklch(17.3% 0 90);
    --bs-link-color: oklch(17.3% 0 90);
    --bs-link-hover-color: oklch(36% 0.13 130);
    --bs-body-font-family: Arial, sans-serif;
    --bs-radius-5: 0;
    --bs-radius-7: 0;
    --bs-border-width: 2px;
    --bs-box-shadow: 4px 4px 0 oklch(17.3% 0 90);
}
```

## 极简现代风

**Style DNA：** 取 Zephyr 的鲜明蓝色、Inter 字体和克制的浅灰表面；依靠网格、留白、字号和细微层级区分信息，而不是堆叠装饰。

**必须保留：** 小到中等圆角、极细冷灰边界、低强度阴影、足够的留白，以及清晰的标题/正文/辅助信息字号阶梯。

**禁止出现：** 大面积玻璃效果、紫蓝渐变、霓虹发光、粗重描边、无功能的装饰图表和每个区块都使用不同强调色。

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(52.8% 0.217 267);
    --bs-primary-fg: oklch(42% 0.19 267);
    --bs-primary-fg-emphasis: oklch(34% 0.16 267);
    --bs-primary-bg: oklch(52.8% 0.217 267);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 9%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 18%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(100% 0 0);
    --bs-secondary-base: oklch(43% 0.03 250);
    --bs-secondary-fg: oklch(40% 0.03 250);
    --bs-secondary-fg-emphasis: oklch(30% 0.03 250);
    --bs-secondary-bg: oklch(94% 0.01 255);
    --bs-secondary-bg-subtle: oklch(96% 0.006 255);
    --bs-secondary-bg-muted: oklch(90% 0.012 255);
    --bs-secondary-border: oklch(82% 0.015 255);
    --bs-secondary-focus-ring: oklch(72% 0.04 255);
    --bs-secondary-contrast: oklch(25% 0.025 255);
    --bs-bg-body: oklch(98% 0.004 250);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(95% 0.01 255);
    --bs-bg-3: oklch(91% 0.012 255);
    --bs-fg-body: oklch(25% 0.025 255);
    --bs-fg-1: oklch(34% 0.025 255);
    --bs-fg-2: oklch(43% 0.03 250);
    --bs-fg-3: oklch(50% 0.025 250);
    --bs-border-color: oklch(91% 0.012 255);
    --bs-link-color: oklch(42% 0.19 267);
    --bs-link-hover-color: oklch(34% 0.16 267);
    --bs-body-font-family: Inter, 'Segoe UI', sans-serif;
    --bs-radius-5: 0.625rem;
    --bs-radius-7: 0.625rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 10px 30px oklch(28% 0.04 267 / 0.08);
}
```

## 温暖纸张风

**Style DNA：** 从 Journal 的珊瑚红主色、紧凑标题和 Clean Blog 的长文衬线正文延伸；背景像未漂白纸张，色彩柔暖但文本保持深色。

**必须保留：** 纸白与深墨的阅读对比、温和而非发灰的分隔线、衬线正文、明确的段落节奏，以及少量珊瑚色作为链接或重点。

**禁止出现：** 纯白冷光界面、荧光色、厚重阴影、毛玻璃、紫蓝渐变和为了复古感而降低正文对比度。

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(67.7% 0.163 24);
    --bs-primary-fg: oklch(48% 0.14 25);
    --bs-primary-fg-emphasis: oklch(39% 0.13 25);
    --bs-primary-bg: oklch(67.7% 0.163 24);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 10%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 20%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(22% 0.02 25);
    --bs-secondary-base: oklch(38% 0.025 65);
    --bs-secondary-fg: oklch(38% 0.025 65);
    --bs-secondary-fg-emphasis: oklch(28% 0.025 65);
    --bs-secondary-bg: oklch(87% 0.03 78);
    --bs-secondary-bg-subtle: oklch(99% 0.009 85);
    --bs-secondary-bg-muted: oklch(93% 0.025 82);
    --bs-secondary-border: oklch(80% 0.03 78);
    --bs-secondary-focus-ring: oklch(68% 0.04 65);
    --bs-secondary-contrast: oklch(25% 0.02 65);
    --bs-bg-body: oklch(97% 0.018 85);
    --bs-bg-1: oklch(99% 0.009 85);
    --bs-bg-2: oklch(93% 0.025 82);
    --bs-bg-3: oklch(88% 0.03 78);
    --bs-fg-body: oklch(30% 0.025 65);
    --bs-fg-1: oklch(36% 0.025 65);
    --bs-fg-2: oklch(42% 0.025 65);
    --bs-fg-3: oklch(49% 0.025 65);
    --bs-border-color: oklch(87% 0.03 78);
    --bs-link-color: oklch(48% 0.14 25);
    --bs-link-hover-color: oklch(39% 0.13 25);
    --bs-body-font-family: Lora, Georgia, serif;
    --bs-radius-5: 0.25rem;
    --bs-radius-7: 0.25rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 2px 8px oklch(36% 0.03 70 / 0.06);
}
```

## 深邃暗黑风

**Style DNA：** 取 Lux 的近黑中性色与后台产品的精确分隔；深色层次以明度差建立，低饱和蓝灰只负责定位和交互。

**必须保留：** 深色模式、深色底上的浅色正文、比背景稍亮的分层表面、清楚可见的边界，以及至少一个足够显眼的焦点色。

**禁止出现：** 纯黑覆盖所有层级、低对比灰字、全屏渐变、荧光描边、玻璃叠层和用阴影替代结构分隔。

```css
:root {
    color-scheme: dark;
    --bs-primary-base: oklch(69% 0.075 228);
    --bs-primary-fg: oklch(78% 0.075 225);
    --bs-primary-fg-emphasis: oklch(86% 0.065 220);
    --bs-primary-bg: oklch(43% 0.06 228);
    --bs-primary-bg-subtle: oklch(25% 0.025 230);
    --bs-primary-bg-muted: oklch(31% 0.035 230);
    --bs-primary-border: oklch(49% 0.055 228);
    --bs-primary-focus-ring: oklch(61% 0.065 228);
    --bs-primary-contrast: oklch(98% 0.006 250);
    --bs-secondary-base: oklch(72% 0.018 250);
    --bs-secondary-fg: oklch(76% 0.018 250);
    --bs-secondary-fg-emphasis: oklch(88% 0.012 250);
    --bs-secondary-bg: oklch(34% 0.012 250);
    --bs-secondary-bg-subtle: oklch(23% 0.013 255);
    --bs-secondary-bg-muted: oklch(29% 0.014 255);
    --bs-secondary-border: oklch(43% 0.015 250);
    --bs-secondary-focus-ring: oklch(57% 0.02 250);
    --bs-secondary-contrast: oklch(98% 0.006 250);
    --bs-bg-body: oklch(18% 0.012 255);
    --bs-bg-1: oklch(22% 0.013 255);
    --bs-bg-2: oklch(27% 0.014 255);
    --bs-bg-3: oklch(32% 0.014 255);
    --bs-fg-body: oklch(91% 0.008 250);
    --bs-fg-1: oklch(84% 0.012 250);
    --bs-fg-2: oklch(74% 0.018 250);
    --bs-fg-3: oklch(66% 0.018 250);
    --bs-border-color: oklch(34% 0.01 248);
    --bs-link-color: oklch(78% 0.075 225);
    --bs-link-hover-color: oklch(86% 0.065 220);
    --bs-body-font-family: Inter, 'Segoe UI', sans-serif;
    --bs-radius-5: 0.5rem;
    --bs-radius-7: 0.5rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 10px 28px oklch(0% 0 0 / 0.28);
}
```

## 清爽商务风

**Style DNA：** 结合 Flatly 的深蓝灰与青绿强调色、Tabler 的高密度中性层级，以及 AdminKit 的清晰数据表面。整体优先传达稳定、清楚和可扫描。

**必须保留：** 中等圆角、轻而明确的边界、浅色工作区与白色内容面的区分、克制的阴影，以及在数据密集处保持紧凑但可读的字号。

**禁止出现：** 大面积高饱和底色、渐变 KPI 卡、悬浮玻璃面板、过度装饰图表和把每个状态都染成不同鲜艳颜色。

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(35.6% 0.039 249);
    --bs-primary-fg: oklch(49% 0.14 256);
    --bs-primary-fg-emphasis: oklch(39% 0.12 256);
    --bs-primary-bg: oklch(35.6% 0.039 249);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 9%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 18%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 35%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(100% 0 0);
    --bs-secondary-base: oklch(71.1% 0.131 174);
    --bs-secondary-fg: oklch(43% 0.09 174);
    --bs-secondary-fg-emphasis: oklch(34% 0.075 174);
    --bs-secondary-bg: oklch(71.1% 0.131 174);
    --bs-secondary-bg-subtle: color-mix(in oklch, var(--bs-secondary-base) 12%, var(--bs-bg-body));
    --bs-secondary-bg-muted: color-mix(in oklch, var(--bs-secondary-base) 22%, var(--bs-bg-body));
    --bs-secondary-border: color-mix(in oklch, var(--bs-secondary-base) 42%, var(--bs-bg-body));
    --bs-secondary-focus-ring: color-mix(in oklch, var(--bs-secondary-base) 50%, var(--bs-bg-body));
    --bs-secondary-contrast: oklch(22% 0.025 174);
    --bs-bg-body: oklch(97.6% 0.006 265);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(94% 0.009 255);
    --bs-bg-3: oklch(91% 0.012 255);
    --bs-fg-body: oklch(29% 0.025 250);
    --bs-fg-1: oklch(36% 0.025 250);
    --bs-fg-2: oklch(44% 0.025 250);
    --bs-fg-3: oklch(51% 0.025 250);
    --bs-border-color: oklch(89% 0.012 255);
    --bs-link-color: oklch(43% 0.14 256);
    --bs-link-hover-color: oklch(34% 0.12 256);
    --bs-body-font-family: Inter, 'Segoe UI', sans-serif;
    --bs-radius-5: 0.5rem;
    --bs-radius-7: 0.5rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 3px oklch(25% 0.02 250 / 0.08);
}
```

## 主题组合与校验

- 先选明暗模式，再选主色；暗色模式要分别定义正文、次级表面、边界、链接和焦点色，不能将浅色主题的浅背景直接覆盖成深色。
- 形态变量可与配色独立调整；替换主色后仍需重新核验它与文字、链接、状态表达及图表颜色的关系。
- 页面局部换肤只在对应区域根节点覆写所需的 `--bs-*` 变量，不污染全站语义色，也不通过新建一套组件颜色规则来绕过 Bootstrap 色彩系统。
- 字体名仅作为候选；若项目没有加载相应字体，必须保留系统字体回退，不得让页面依赖未声明的远程字体。

[1]: https://github.com/thomaspark/bootswatch
[2]: https://github.com/tabler/tabler
[3]: https://github.com/themesberg/volt-bootstrap-5-dashboard
[4]: https://github.com/adminkit/adminkit
