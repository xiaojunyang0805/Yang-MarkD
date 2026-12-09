# Mermaid 测试 / Mermaid Test

## 流程图 Flowchart

```mermaid
flowchart LR
    A[打开文件] --> B{是 Markdown?}
    B -- 是 --> C[渲染预览]
    B -- 否 --> D[显示错误]
    C --> E[(缓存 cache_key)]
```

## 时序图 Sequence

```mermaid
sequenceDiagram
    participant U as 用户
    participant App as Yang-MarkD
    U->>App: 拖入 *.md 文件
    App-->>U: 显示预览
    Note over App: Mermaid 异步渲染
```

## 甘特图 Gantt

```mermaid
gantt
    title 发布计划
    dateFormat YYYY-MM-DD
    section 开发
    Mermaid 支持 :a1, 2026-12-10, 5d
    测试         :after a1, 3d
    section 发布
    v1.0.5       :milestone, 2026-12-20, 0d
```

## 类图 Class

```mermaid
classDiagram
    class ContentView {
        +renderedHtml
        +fontSize
    }
    class App {
        -mermaidCache
        +openFile()
    }
    App --> ContentView
```

## 饼图 Pie

```mermaid
pie title 语言占比
    "JavaScript" : 70
    "CSS" : 20
    "Rust" : 10
```

## 语法错误 Broken diagram

```mermaid
flowchart LR
    A --> 
    this is not valid ))((
```

## 普通代码块 Plain code (unchanged)

```javascript
const a_b_c = 1 * 2;
```

```
┌──────┐
│ 方框 │
└──────┘
```
