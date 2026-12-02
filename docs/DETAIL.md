# impeccable-dsh · 详情

给编码 agent 的一套设计词汇。不是「配色建议合集」，而是一个有立场的评审者：先判断这块界面该不该动，再按 24 个 playbook 里的一个执行，最后用渲染结果自检。

## 能力

- **24 个命令**，分构建 / 评估 / 精修 / 增强 / 修复 / 迭代六类。无参数时给出与当前上下文相关的菜单，不会自作主张直接开跑。
- **质量底线**：`reference/craft-floor.md` 在每次改动 UI 之前必须读，里面是绝对禁令和检测器抓不到的反射动作。
- **引擎能力**（非文本能给的部分）：
  - `impeccable shot <page>` —— 按实际投放尺寸渲染并截图，用来看而不是猜；
  - 设计检测器 —— UI 文件改动后自动跑，报告可访问性、排版、间距问题；
  - `doctor` —— 检查 `PRODUCT.md` / `DESIGN.md` 与本版本的漂移。
- **设计系统沉淀**：`document` 从既有代码生成 `DESIGN.md`；`extract` 把可复用的 token 和组件抽出来。

## 用法

```
/impeccable                     # 上下文菜单
/impeccable critique src/app    # 设计评审 + 启发式打分
/impeccable polish              # 发布前的最后一轮质量打磨
/impeccable animate             # 加动效，先过「该不该动」的闸门
```

模型也可以按描述自动选中它——描述里覆盖了界面设计、重设计、评审、审计、打磨、简化、加固、动效、文案、可访问性、响应式、设计系统。

## 与 DSH 的差异

| 上游假设 | 本包做法 |
|---|---|
| 启动器在 `.dsh/skills/impeccable/scripts/impeccable` | 注册时把正文里的路径改写成 `bin/impeccable.mjs`（内存内改写，磁盘不动） |
| 模型自己 `exec` 启动器 | 统一走 `node bin/impeccable.mjs <verb>`，由 shim 按平台选 `impeccable` 或 `impeccable.cmd` |
| 项目级 `.dsh/skills` 被扫描 | 本 profile 的 `skill-filesystem` 未激活，因此以 bundle 形式注册 |

`reference/` 下 46 个文件由模型直接从磁盘读，保留上游原文；注册时的前言说明了同一套路径映射。

## 前置条件

首次调用需要联网：启动器会下载对应平台的引擎（约 10 MB），并按 `scripts/engine-checksums.txt` 校验。没有网络时走上游自带的降级路径——直接读 `PRODUCT.md` / `DESIGN.md`，跳过引擎继续做设计工作，不会报错中断。

## 已知限制

- `live` / `generate` 会拉起上游自带的浏览器，而不是 DSH 的浏览器工具。功能可用，但是第二个浏览器实例。
- `/impeccable hooks on` 会往当前项目写 hook。默认不开；需要用户显式调用。
- 引擎版本固定在 `skills/impeccable/scripts/VERSION`（当前 0.1.34）；升级引擎需要重新同步上游并重跑 `node scripts/check.mjs --update`。
