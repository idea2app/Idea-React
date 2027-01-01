# Bootstrap 6 色彩与形态预设

以下六套预设把 [Bootswatch][1] 的 Lux、Journal、Brite、Zephyr、Flatly 变量，以及 [Tabler][2]、[Volt][3] 和 [AdminKit][4] 的后台色彩、字体、圆角和阴影特征转译为 OKLCH 种子。数值是对上游色值的近似感知转换与场景化整理，不是逐像素复刻。

每次只选一套作为基线。将选中的 `:root` 变量块放在 Bootstrap 样式之后；不要把多个完整预设依次叠加。可独立替换配色和形态变量，但保留语义角色。明暗模式应由色彩 Skill 单独校准，不能只靠更换主色推断。所有文本、交互状态和色面组合仍须做对比度检查。

## 奢华杂志风

**Style DNA：** 黑墨、骨白与克制的黄铜色；标题用高对比衬线体，正文留出呼吸感。灵感来自 Lux 的近黑中性色、编辑式标题层次，以及 Volt 暖金色点缀。

**必须保留：** 细边线、接近直角的微小圆角、标题与正文显著的字号差、少量金色作为引导而非大面积底色。

**禁止出现：** 大面积金属渐变、玻璃质感、发光描边、紫蓝渐变，以及把每张内容卡片都做成浮起的厚重面板。

```css
:root {
    color-scheme: light;
    --bs-primary: oklch(65.7% 0.089 77);
    --bs-secondary: oklch(55.2% 0.077 80);
    --bs-body-bg: oklch(95.4% 0.013 82);
    --bs-body-color: oklch(25.6% 0.004 85);
    --bs-secondary-bg: oklch(98.2% 0.002 248);
    --bs-tertiary-bg: oklch(92% 0.016 86);
    --bs-border-color: oklch(88.8% 0.032 78);
    --bs-link-color: oklch(55.2% 0.077 80);
    --bs-link-hover-color: oklch(43% 0.07 78);
    --bs-font-sans-serif: 'Newsreader', Georgia, serif;
    --bs-font-serif: 'Newsreader', Georgia, serif;
    --bs-border-radius: 0.125rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 2px oklch(25% 0.01 80 / 0.06);
}
```

## 新粗野主义

**Style DNA：** 来自 Brite 的酸橙主色与黑白硬对比；构图直接、轮廓可见、强调块像印刷色块。字体用厚重无衬线，短标题比说明文案更抢眼。

**必须保留：** 方正或近方正的边角、至少 2px 的深色边线、明确的实色投影、酸橙只用于少数焦点，以及黑字覆盖亮色块的可读性。

**禁止出现：** 柔和毛玻璃、低对比灰线、渐变、紫蓝科技光、过度圆润的药丸形表面和没有信息职责的装饰卡片。

```css
:root {
    color-scheme: light;
    --bs-primary: oklch(84.4% 0.205 129);
    --bs-secondary: oklch(17.3% 0 90);
    --bs-body-bg: oklch(99.6% 0.009 100);
    --bs-body-color: oklch(17.3% 0 90);
    --bs-secondary-bg: oklch(100% 0 90);
    --bs-tertiary-bg: oklch(92% 0.01 100);
    --bs-border-color: oklch(17.3% 0 90);
    --bs-link-color: oklch(17.3% 0 90);
    --bs-link-hover-color: oklch(45% 0.12 130);
    --bs-font-sans-serif: 'Space Grotesk', 'Arial Black', sans-serif;
    --bs-font-serif: Georgia, serif;
    --bs-border-radius: 0;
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
    --bs-primary: oklch(52.8% 0.217 267);
    --bs-secondary: oklch(32.9% 0.035 246);
    --bs-body-bg: oklch(98.4% 0.003 248);
    --bs-body-color: oklch(26.2% 0.009 248);
    --bs-secondary-bg: oklch(100% 0 90);
    --bs-tertiary-bg: oklch(94.4% 0.011 252);
    --bs-border-color: oklch(90% 0.01 252);
    --bs-link-color: oklch(52.8% 0.217 267);
    --bs-link-hover-color: oklch(42% 0.19 267);
    --bs-font-sans-serif: Inter, ui-sans-serif, system-ui, sans-serif;
    --bs-font-serif: Georgia, serif;
    --bs-border-radius: 0.375rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 2px oklch(26% 0.02 250 / 0.06);
}
```

## 温暖纸张风

**Style DNA：** 从 Journal 的珊瑚红主色、紧凑标题和 Clean Blog 的长文衬线正文延伸；背景像未漂白纸张，色彩柔暖但文本保持深色。

**必须保留：** 纸白与深墨的阅读对比、温和而非发灰的分隔线、衬线正文、明确的段落节奏，以及少量珊瑚色作为链接或重点。

**禁止出现：** 纯白冷光界面、荧光色、厚重阴影、毛玻璃、紫蓝渐变和为了复古感而降低正文对比度。

```css
:root {
    color-scheme: light;
    --bs-primary: oklch(67.7% 0.163 24);
    --bs-secondary: oklch(36.1% 0.02 58);
    --bs-body-bg: oklch(97.4% 0.014 85);
    --bs-body-color: oklch(36.1% 0.02 58);
    --bs-secondary-bg: oklch(99% 0.008 85);
    --bs-tertiary-bg: oklch(93% 0.025 82);
    --bs-border-color: oklch(88.8% 0.032 78);
    --bs-link-color: oklch(55% 0.14 25);
    --bs-link-hover-color: oklch(45% 0.13 25);
    --bs-font-sans-serif: 'Open Sans', Arial, sans-serif;
    --bs-font-serif: Lora, Georgia, serif;
    --bs-border-radius: 0.25rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 2px 8px oklch(36% 0.03 70 / 0.06);
}
```

## 深邃暗黑风

**Style DNA：** 取 Lux 的近黑中性色与后台产品的精确分隔；深色层次以明度差建立，低饱和蓝灰只负责定位和交互。

**必须保留：** `color-scheme: dark`、深色底上的浅色正文、比背景稍亮的分层表面、清楚可见的边界，以及至少一个足够显眼的焦点色。

**禁止出现：** 纯黑覆盖所有层级、低对比灰字、全屏渐变、荧光描边、玻璃叠层和用阴影替代结构分隔。

```css
:root {
    color-scheme: dark;
    --bs-primary: oklch(67.4% 0.06 229);
    --bs-secondary: oklch(71% 0.02 240);
    --bs-body-bg: oklch(19% 0.005 248);
    --bs-body-color: oklch(93% 0.003 106);
    --bs-secondary-bg: oklch(23% 0.008 248);
    --bs-tertiary-bg: oklch(29.5% 0.007 248);
    --bs-border-color: oklch(34% 0.01 248);
    --bs-link-color: oklch(76% 0.08 225);
    --bs-link-hover-color: oklch(84% 0.07 220);
    --bs-font-sans-serif: Inter, ui-sans-serif, system-ui, sans-serif;
    --bs-font-serif: Georgia, serif;
    --bs-border-radius: 0.25rem;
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
    --bs-primary: oklch(35.6% 0.039 249);
    --bs-secondary: oklch(71.1% 0.131 174);
    --bs-body-bg: oklch(97.6% 0.006 265);
    --bs-body-color: oklch(32.9% 0.035 246);
    --bs-secondary-bg: oklch(100% 0 90);
    --bs-tertiary-bg: oklch(93% 0.007 250);
    --bs-border-color: oklch(92.8% 0.007 234);
    --bs-link-color: oklch(53.2% 0.156 256);
    --bs-link-hover-color: oklch(43% 0.14 256);
    --bs-font-sans-serif: Inter, ui-sans-serif, system-ui, sans-serif;
    --bs-font-serif: Georgia, serif;
    --bs-border-radius: 0.5rem;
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
