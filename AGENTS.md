# AGENTS.md

## 上游同步

[Bootstrap][1] 组件更新时，应遵循以下步骤更新本代码库：

1. 拉取 https://github.com/twbs/bootstrap/tree/main/site/src/content/docs/components 目录下的最新代码
2. 将更新的组件文档同步到本库的 `document/app` 目录，可能需要转为 MDX 格式；
   保留上游正文、章节顺序与示例覆盖范围，用本项目组件重写示例，仅按实际情况删减不适用章节，
   不将整篇文档大幅改写成 quick start。用户指定版本时以该版本为准。
3. 根据更新的组件文档，新增或修改本库中的对应组件，并将实现的组件应用回前面的 MDX 文档中
4. 根据更新的文档和组件，编写 `test` 目录的单元测试，以 `ComponentName.test.tsx` 规范命名文件

## 组件风格

### 只依赖 Props 的组件

```tsx
import { FC } from 'react';

export interface MyComponentProps {
    message: string;
}

export const MyComponent: FC<MyComponentProps> = ({ message }) => <div>{message}</div>;

MyComponent.displayName = 'MyComponent';
```

### 依赖 State 的组件

```tsx
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

@observer
export class MyComponent extends Component {
    static displayName = 'MyComponent';

    @observable
    accessor count = 0;

    @action
    increment = () => {
        this.count++;
    };

    render() {
        return <button onClick={this.increment}>{this.count}</button>;
    }
}
```

### 依赖 Store 的组件

```tsx
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

export class MyModel {
    @observable
    accessor count = 0;

    @action
    increment() {
        this.count++;
    }
}

@observer
export class MyComponent extends Component {
    static displayName = 'MyComponent';

    store = new MyModel();

    handleIncrement = () => this.store.increment();

    render() {
        const { count } = this.store;

        return <button onClick={this.handleIncrement}>{count}</button>;
    }
}
```

### 依赖事件委托、监听数据变更的组件

```tsx
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { ObservedComponent, reaction } from 'mobx-react-helper';
import { MouseEvent } from 'react';
import { Button, Table } from 'idea-react';

export interface ChoiceTableProps {
    resetKey: string;
    onSelect?: (value: string) => unknown;
}

@observer
export class ChoiceTable extends ObservedComponent<ChoiceTableProps> {
    static displayName = 'ChoiceTable';

    @observable
    accessor selected = '';

    @reaction(({ observedProps: { resetKey } }) => resetKey)
    @action
    resetSelection() {
        this.selected = '';
    }

    @action
    select = (value: string) => {
        this.selected = value;
    };

    handleClick = ({ target, currentTarget }: MouseEvent<HTMLTableElement>) => {
        if (!(target instanceof Element)) return;

        const button = target.closest<HTMLButtonElement>('button[data-choice]');
        const { choice } = button?.dataset || {};
        if (!choice) return;

        this.props.onSelect?.(choice);

        this.select(choice);
    };

    renderChoice = (value: string) => (
        <tr key={value}>
            <td>
                <Button data-choice={value} active={this.selected === value}>
                    {value}
                </Button>
            </td>
        </tr>
    );

    render() {
        return (
            <Table onClick={this.handleClick}>
                <caption>Choose an item</caption>
                <tbody>{['One', 'Two', 'Three', 'Four'].map(this.renderChoice)}</tbody>
            </Table>
        );
    }
}
```

## 工作范围与组件边界

- 只实现用户要求的内容；不要擅自新增页面、组件规格文档、示例或其它功能。
- 文档站要用到的 [Bootstrap 官方组件][2] 必须先在 `source/` 封装为通用组件，
  再由文档站引用，不是将其专用组件放进组件库。
- 文档与示例统一引用封装后的组件，MDX 不直接书写 Bootstrap 组件类名，只有展示原始 HTML（如无 JS 示例）时，代码块才保留类名写法。
- 复刻上游示例时，优先使用本项目现有组件组合实现对应效果；不以原始 HTML、Bootstrap 类名或上游组件替代已有的本项目组件。
- 封装工具类时优先合并到语义相关的现有组件：专用类和可组合的样式、CSS 变量通过类型安全的 Props 暴露；仅有一个通用于任意标签的短工具类、没有额外组合价值时，不为其单独创建组件。
- 替换为封装组件应真正简化调用；若需要额外添加工具类才能维持原效果，保留原写法。
- 文档站公共布局、组件、模型和样式放在 `document/component/`；仅供单个页面或示例使用的实现与对应路由文件同级存放；以上均不得从组件库导出或混入发布包。
- 页面基础布局单独提供 Bootstrap 样式链接，由文档布局复用；不得为获取当前路由等信息使用客户端 Hook 将静态页面改为客户端渲染。
- 静态展示组件保持服务端可渲染；仅把需要浏览器 API 或交互状态的最小组件边界标记为客户端组件，不用 Context、Model 令整个组件树进入客户端渲染。
- 每个模块自行导出其定义的公共 API；聚合入口可导出模块，但不从定义模块重复转出其它模块的 API。
- 多个同前缀的文件归入同名文件夹，文件使用 `index.tsx`、`model.ts`、
  `style.module.css` 等短名，并同步调整所有引用。
- 代码过长的组件模块按职责拆分到同名目录；静态函数组件和有状态的类组件可分别放在 `static.tsx`、`dynamic.tsx`，拆分后仍过长时继续按组件职责拆分，并保留原有公共导入路径。

## 复杂组件架构

### 职责与单向流

- 遵循 AOP、单一职责与关注点分离，优先复用现有模型和框架组合机制，避免过度抽象。
- 按实际需要参考 MVC、MVVM、MVP 范式，以 View Model 作为业务统筹中枢，不为套用范式增加无必要的类或抽象层。
  少量、仅供单个组件使用的状态可以直接写为类组件实例成员，不必独立状态类。

| 职责                | 负责                                                                       | 不负责                                         |
| ------------------- | -------------------------------------------------------------------------- | ---------------------------------------------- |
| View（组件）        | 根据 Props 初始化与同步模型，绘制界面，转发交互和浏览器事件，管理生命周期  | 业务策略、分页或目标选择、异步业务流程         |
| View Model（Store） | 统筹业务规则、异步流程、数值计算、可观察状态和执行计划，处理完成或中断反馈 | 访问 DOM、测量布局、注册浏览器事件             |
| DOM 适配器          | 提供数值化布局快照，执行模型状态要求的 DOM 副作用，反馈测量和执行事实      | 反向查询整个模型，替模型决定业务策略或选中状态 |

- 业务行为、异步流程和状态集中在内聚的模型类中，不集中到 React hooks 或零散工具函数里；
  真正无状态、聚焦的数值转换可以使用纯函数。
- 组件重绘和命令式 DOM 副作用均由模型的可观察状态驱动：`observer` 消费展示状态，
  `reaction` 观察执行计划，CSS 响应渲染后的类名或样式，不建立两套业务控制器。
  执行器通过明确的回调反馈事实，而不是获取整个 Store 再作决策。
- 测量与 DOM 执行可以共用一个普通类，以接口和方法区分职责，不为每项职责机械增加文件或类。
  动画帧可由状态触发的执行器或 CSS 完成，不为逐帧数值强制触发 React 重绘。

```mermaid
flowchart LR
    Events["用户交互 / Props / 浏览器事件"] --> Model["View Model"]
    Measure["DOM 测量"] -->|数值快照| Model
    Model --> State["可观察状态 / 执行计划"]
    State --> View["View 渲染"]
    State --> Effects["DOM 执行器 / CSS"]
    View -->|挂载 / 布局失效| Measure
    Effects -->|完成 / 中断事实| Model
    Effects -->|布局失效| Measure
```

图中的反馈是下一次模型输入，仍遵循“输入 → 模型决策与状态 → 渲染或执行 → 事实反馈”的单向数据或操作流；
不是 View 与执行器相互调用业务逻辑的双向控制。

### 测量与生命周期

- 测量优先在挂载后、转场前或布局失效时进行并复用快照；必要时先中断动画再重测，避免逐帧交错读写布局。
- 充分利用类属性初始化状态、恢复 Promise 和订阅 disposer，不将可声明的初始化集中到 `initialize()` 中。
  DOM 测量、事件监听与其它浏览器副作用只在客户端挂载后启动，卸载时释放观察、监听、计时器和动画资源。
- 替换模型或切换模式时，清理旧副作用并按需恢复选中状态、播放意图等业务状态；
  无关 Props 更新不重建模型或重置仍有效的订阅与计时器。
- 异步恢复或执行完成后，核对实例及当前操作是否仍有效，避免已销毁实例重新绑定监听，或旧结果覆盖新状态。
- 按职责而非文件数量划分结构，优先删除重复决策与转发；模型规则用数值输入验证，真实布局仍按“测试与验证”章节进行浏览器验证。

### 接线示例

以下用现有 Carousel 类展示最小接线：组件先创建 Store、取得挂载后的 DOM，再建立状态观察与事实反馈；
JSX 通过 `observer` 消费同一个 Store。示例函数只为展示挂载／卸载两阶段，实际组件可直接放入生命周期方法，不必新增绑定层。

```ts
import { reaction } from 'mobx';

import { ScrollCarouselModel } from './source/Base/Carousel/model';
import { CarouselScroll } from './source/Base/Carousel/scroll';

function mountEffects(
    store: ScrollCarouselModel,
    scroller: CarouselScroll,
    root: HTMLElement,
    track: HTMLElement
) {
    const stopMotion = reaction(() => store.motion, scroller.apply);
    const onResize = () => {
        store.interrupt();

        scroller.refresh(true);
    };

    scroller.mount(root, track, {
        onLayout: store.refresh,
        onScroll: store.syncScroll,
        onComplete: store.complete,
        onResize
    });
    store.mount();

    return () => {
        stopMotion();
        scroller.dispose();
        store.dispose();
    };
}
```

## 状态与回调

- 仅依赖 props 的展示组件使用函数组件；需要状态、行为或生命周期时使用类组件与 MobX。
- 使用 MobX stage-3 装饰器（如 `@observable accessor`、`@computed`、`@action`）。
- 已有 action 边界（`@action` 或 `action()`）时不要再套 `runInAction()`。异步方法的 `await` 之后不继承 action 边界，后续状态更新应调用独立的 action（`@action` 方法或 `action()` 包装的实例方法），不能直接删除包装后裸写状态。
- 仅把调用转发给模型 action 的事件方法不再加 `@action`，action 边界由模型方法负责。
- 回调函数的对象参数优先解构；需要把完整事件传给外部回调或保留事件方法调用上下文时，
  可以保留事件对象，在函数体中解构所需字段。
- 类组件的所有事件回调写成箭头函数形式的类实例方法，直接传给事件属性；
  不在 JSX 中内联事件处理函数，也不在渲染过程中创建事件包装函数。
- 不作为回调传递、不需要绑定 `this`、返回语句前有其它语句的类方法优先使用原型方法；需要独立传递时保留绑定。
- 事件处理器先调用外部 `props` 回调，空行后再执行组件自身逻辑；处理器内的不同步骤之间用空行分组。
- 类型兼容时直接传入已有函数作为回调，不添加只转发调用的包装函数。
- 仅在一次性配置处使用、需要绑定额外参数的简单回调直接写在传值处；不为其声明不可复用的方法。
- 返回值不参与逻辑的外部回调类型写作 `(...) => unknown`（如 `onSelect`），不用 `void` 限制返回值，也不写 `any`。
- 封装第三方组件事件时提供类型安全的 Props 回调，保留事件数据及可取消事件的 `preventDefault()` 语义；避免覆盖同名原生事件。
- Bootstrap 官方文档列出的组件事件均通过 Props 暴露：官方 JS 触发的事件直接转发，自主实现的组件对齐上游事件的数据、顺序、取消和完成时机。
- 可迭代集合（如 `NodeList`）优先用展开语法；可选查询结果需保留空集合回退。
- 多个同类型字段使用 `type` 和 `Record` 简写；含子元素的属性优先使用 `PropsWithChildren`。
- 文本内容优先通过 `children` 传入，不另设重复用途的命名属性。
- 嵌套较深、行数较长的大型 JSX 功能块提取为类组件渲染方法或无状态函数组件；类组件的多个渲染片段写成独立的 `renderXxx` 类实例方法，可直接作为 `map` 回调，不在函数组件内嵌套渲染函数或用闭包模拟类。
- 过长或嵌套过深的回调和分支提取为聚焦的类实例方法；生命周期方法保持简洁，主要描述核心流程。末尾的长条件分支优先提前返回。
- 所有图标通过 [Icon][3] 渲染，不另写图标组件或自绘 SVG；
  使用相应图标字体样式，并保留必要的无障碍标签。

## 代码风格

- 优先复用 `web-utility` 中语义匹配的工具函数，如日期格式化；不为强行使用工具而增加复杂转换。日期偏移须区分固定时长与本地日历日期，保留跨夏令时等场景的原有语义。
- 只有返回或赋值一条语句的函数/箭头方法化简为表达式体（含 `action(() => ...)`）； 相邻的两个返回分支优先合为三目表达式，仅用于区分两种返回值的提前 `return` 也改为三目。
- 返回前的最后一个语句不影响返回值时，可与 `return` 合并。
- 可空引用上的单个调用或链式操作直接使用可选链，不写单独的 `if (!value) return;` 守卫。
- 对象字面量与 JSX 中的复杂条件表达式或片段先提取为具名局部变量，保持结构简洁。
- 可选 props 的默认值写在解构参数中（如 `className = ''`、`rows = 3`），不在表达式里用 `|| ''` 兜底。
- 向子组件透传时只解构需要特殊处理的 props，其余用 `...this.props` 展开，不逐项转发。
- 多个组件共享的属性定义在基础模块，组件通过 `extends`、`Omit` 或类型别名复用，不从组件文件再导出基础模块的类型。
- 没有成员声明体的 `interface` 改用 `type` 与交叉类型表达。
- 单根节点组件复用 `source/Helper/Polymorphic.ts` 的泛型与组合机制支持 `as`，透传目标组件属性；
  片段或多根节点组件不强行添加包装节点，类组件的 `ref` 保持实例语义。
  类组件显式声明 `declare readonly props: PolymorphicClassProps<T, Props>`，避免 React 的
  `Readonly` 映射丢失目标属性的联合类型；内部按需使用类型收窄 getter。
- 用通用组件替换原生元素或已有组件时，使用 `as` 指定原元素/组件，并保留其语义、属性、事件和行为；不因替换标签而丢失原有能力。优先复用组件已有的属性透传，避免重复包装。
- 表单组件的原生控件属性直接暴露为组件顶层 props，不封装在 `inputProps` 等嵌套对象中。
- 组件 Props 优先用 `Pick`/`Omit`/`extends` 复用已有类型，不重复声明；按外观、内容、状态、行为的顺序分组排列。
- JSX 属性按 `as`、HTML 通用静态属性、组件基础选项、具体数据与状态、回调属性排序；相同键值的 props 可用对象字面量简写后展开。
- 在示例中将核心组件选项放在辅助属性之前；`className` 等通用外观属性可置前，`href`、`target`、`rel` 和无障碍标签等辅助属性放在核心选项之后。
- 包装上游能力时，公开命名优先与对应的上游类或概念对齐；目录名描述组件的完整职责，避免以单项功能命名综合组件。
- 已由现有属性表达的状态不再增加重复开关，例如图标名称已足以决定是否启用图标样式。
- 同一模块的类型与值合并为一条 import，不拆成 `import type` 与 `import` 两条。
- 重复前缀或后缀的字符串联合类型优先用模板字符串类型合并。
- 渲染前需要多步分类或整理的 Props，或复杂条件样式对象，提取为 getter；渲染方法主要负责组织 JSX。
- 逻辑表达式或三目运算中的长 JSX 分支提取为渲染方法或模块顶级渲染函数，将条件判断留在调用处，避免深层缩进。
- JSX 中不同逻辑块（如触发器与浮层）之间用空行分隔。
- JSX 中超过 3 个类似子元素使用集合迭代渲染，不重复展开。

## 错误处理

- 没有特殊恢复或业务处理的错误不在局部捕获、转换为错误状态或重复展示，让其继续向上传播。
- 页面根组件统一监听 `unhandledrejection`，以 `alert()` 或 Toast 展示错误；监听随组件挂载注册、卸载移除，不在每个页面或模型重复实现。
- 仅为释放资源、复位加载状态时使用 `finally`，不吞掉异常；异步后的状态修改仍经过 action。
- 标准浏览器 API 直接调用，不为已广泛支持的能力额外添加检测或静默降级；调用失败交由统一错误处理。

## 文档站、样式与文案

- 文档站使用 ViNext，保留 MDX 支持并以纯 SSG 导出；部署静态文件，不依赖运行时服务器。
- 文档站编译插件按职责拆分到 `document/plugin/` 的独立模块，共享类型单独定义；`document/vite.config.ts` 只负责导入与配置编排。
- 通用编译插件不耦合特定框架的 CSS 类名；通用样式通过参数传入，或用标准 `style` 属性表达。
- 文档中的 `mermaid` 围栏使用 `beautiful-mermaid` 在 MDX 编译期生成 SVG，不引入客户端渲染器或 Headless Browser；保留无障碍说明并用 CSS 变量适配主题。
- 文档站页面参考上游设计，但品牌使用 **Idea React**，版本、许可证、安装命令、链接及其它文案
  均以本项目实际情况为准；保留必要的上游版权和许可证声明。
- 同步上游文档时保留正文主题、章节顺序、示例覆盖与必要资源；逐段将说明和示例改写为本项目真实 API，仅删除确实不适用的内容，不将完整指南大幅缩写成 quick start。文档示例只使用本库实际导出的包路径、组件能力和已验证的官方链接。
- 保持对应页面的上游一级标题和适用章节的标题层级；同一页面中的多个可封装组件按主题扩展，不因只实现部分内容而更改页面主题。
- 不直接体现本库或组件用法的上游通用页面，在对应分类入口链接上游，不复制整页；不要把这一规则扩大为删减仍有本项目使用价值的其它章节。
- 浏览器兼容文档链接上游 CSS 支持政策，重点说明本库额外依赖的 JS 标准和 Web API、适用的编译及 polyfill 方式；未经实测不推断整库的浏览器支持范围。
- 文档只说明使用者需要配置的公开 API，不要求用户设置组件内部类名或复述无须操作的实现细节。
- 对照上游示例时保留其主要视觉效果与交互，在本地开发环境检查实际渲染；说明只保留使用者需要采取的操作及适用条件，避免将内部实现细节当作普遍要求。
- 图标与文字组合须验证实际垂直对齐；测试 MDX 渲染结果，避免自动生成的段落等节点改变布局或语义。
- 上游历史 API 变更放在迁移指南中；组件文档仅在上游组件页有相应提示时保留提示，并链接到本项目迁移指南。
- 文案中的缩写使用全大写形式（如 NPM、CSS）。
- 通用社区入口统一指向本仓库的 GitHub Discussions；问题上报、Pull Request 与贡献者等专用链接保留其语义。
- 修改导航分类或路由命名时，同步更新页面标题、导航、页脚、站点链接和所有引用；确认新路由真实存在，并全局清理旧名称及失效路径。
- 文档导航按上游对应分类组织，图标颜色及亮暗主题色阶对照上游；本项目独有分类使用适合站点的样式。
- 页面格式以简洁、可读为准：文档可用 MDX，非文档页（包括首页）在能减少缩进时也可用
  MDX，不强制非文档页只能使用 TSX 或 MDX。
- 文档说明优先简短、分点组织；将不同配置项、行为或注意事项分别列出，避免多个主题挤在长段落中。
- 跨页面共享的导航栏等结构放在公共布局中，不重复写入单个页面。
- 上游来源与版权许可说明集中在网站公共页脚，不在各篇组件文档重复，也不添加指向上游单页源码的链接。
- MDX 中的大段静态文本优先使用 Markdown，而非嵌套的 JSX 文本块。
- 从 `unpkg.com` 引入 Bootstrap CSS，严禁使用 Tailwind CSS 及其插件、配置和工具类。
- 所有组件依赖的第三方 CSS 由使用方通过 `<link />` 引入；
  组件源码不导入或打包这些样式，文档站在公共布局中统一从 `unpkg.com` 加载。消费者不限定 CDN；安装指南可提供经验证的其它 CDN，并用代码块提供可复制地址。
- 页面专属 CSS 通过 `*.less` 全局导入，或通过 `*.module.less` 导入并使用模块类名；不得使用 `?inline` 等方式导入 CSS 源文再注入 `<style>`。
- MDX 与 TSX 页面均直接导入页面 CSS/LESS；MDX 编译仅在 RSC 环境通过 `recmaPlugins` 注入 `import.meta.viteRsc.loadCss()`，补齐 RSC 默认仅识别 JS/TS 的样式资源处理。可独立命名的页面样式使用 CSS/LESS modules，覆盖上游全局选择器的样式保留全局 LESS。
- JSX/MDX 元素没有子节点时使用自闭合标签。
- 能用 [Bootstrap 6 CSS 工具类][4] 的样式不写自定义 CSS，替换时保留原有层叠、响应式及 RTL 等语义；剩余样式使用 CSS modules；必须保留原始类名的页面专属样式可用 `*.less` 全局导入，且仅由对应页面引用；需要嵌套的模块样式使用 LESS modules。
- LESS 样式优先将伪类、伪元素、后代选择器及媒体查询嵌套在最近的相关选择器中，避免重复书写父选择器。
- 本库使用 LESS，不使用 SASS，也不提供面向使用者的 LESS 定制接口，新增外观定制能力优先开放 CSS 变量。
- 可由 CSS 或 Bootstrap 工具类静态表达的布局、状态与堆叠关系优先用 CSS，避免为此引入客户端状态或 Context、Model。
- 样式模块的类型声明合入已有的 `source/types.d.ts`，不要另建重复声明文件。
- 文档示例使用文档专用 Demo 组件时，为 `CodeExample` 提供源码路径；仓库内路径相对于仓库根目录且不以 `/` 开头，外部源码可传绝对 URL。
- Read Me 以功能简介与 quick start 为主；开发规范、实现约束、测试与发布注意事项集中放在本文件，不把 Read Me 写成规格文档。组件和指南文档仍须保留使用者需要的完整主题、章节和示例，不因要求精简 Read Me 而删减。
- 代码和目录结构变化时同步更新相关 Markdown，移除失效的路径与描述。
- Markdown 正文中的链接采用文末数字引用：正文写 `[text][number]`，文末写 `[number]: URL`；图片链接同样使用引用形式。行末链接（如组件列表项）无需改为文末引用，可保留 `[text](URL)`。
- 每篇文档的数字引用按首次出现顺序从 1 连续编号；重复链接复用同一编号，修改后同步整理正文与定义，移除未使用定义，不留跳号、重复或悬空引用。
- 组件目录优先列出上游标准组件，再列扩展组件。
- 静态站搜索优先采用最简单可用的方案，开发与生产共用 MDX/TSX 源码索引器并通过同一 RSS 地址加载，RSS 包含完整纯文本正文供搜索与订阅复用；不依赖编译后的 HTML，不维护手写页面清单，不为索引格式或具体技术额外引入不必要的服务和框架。

## 测试与验证

- 使用 Node.js 原生 test runner、`node:assert/strict` 和原生 mock，不引入外部测试框架。
- 不同测试阶段的断言与后续操作之间留空行，区分准备、操作和验证。
- Node.js 测试中等待计时器时使用 `node:timers/promises`，不手写 Promise 包装计时器。
- 通用组件单元测试放在 `test/`，按 `source/` 对应模块的子目录结构存放，仅含一个测试文件的组件子目录省略该层，遵循 `ComponentName.test.tsx` 命名；
  不为文档站专用组件和模型编写或保留单元测试。
- 迁移或拆分组件时保留仍适用的功能及测试覆盖，尤其要验证分组选项等组合能力。
- 按改动范围运行相关类型检查、Lint、测试和构建；页面交互与响应式布局通过浏览器验证。
- 列表与弹层检查大量内容时的滚动和溢出，并验证键盘焦点、悬浮状态及不同主题下的可读对比度。
- 纯 SSG 构建不仅要检查退出码，还要确认实际导出的 HTML 等静态文件及路由，
  避免将路由被跳过的构建误判为成功。

## 开发命令与部署

从仓库根目录执行：

```sh
pnpm install -r
pnpm test -r
pnpm build -r
```

- `test` 使用 Node.js 原生 runner，需要 Node.js 22.18+，并做 TypeScript 检查。Lint 与格式检查针对本次修改文件运行。
- 根目录 `pnpm build` 构建 TypeDoc、旧预览站与组件发布包；现有根构建、发布部署仍使用 `docs/`，不能将其误当作 ViNext 文档工作区的构建或部署。
- 文档工作区单独构建，只部署 `document/dist/client/`；部署到子目录前配置 `document/next.config.ts` 的 `basePath`，并验证静态资源、搜索索引和结果链接。
- 开发模式按请求从当前 MDX/TSX 页面生成 RSS 搜索索引；生产模式用同一索引器生成静态 RSS 与 Sitemap，生产搜索需构建后预览静态产物。
- 浏览器验证包括键盘交互、主题恢复、错误弹窗、失败后重试与不同视口；文档站不依赖 Node.js 或 Worker 运行时。

## PR 审核

- 审核意见应通查同类问题，而非只改被评论的单行；将可复用的要求归纳到本文件，不夹带无关功能或修改。

[1]: https://getbootstrap.com/
[2]: https://getbootstrap.com/docs/6.0/components/
[3]: source/Extension/Icon.tsx
[4]: https://getbootstrap.com/docs/6.0/utilities/
