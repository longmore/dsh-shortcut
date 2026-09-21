<div align="center">

# ⌨️ DSH Shortcut

**专为 DeepSeek Harness Web 打造的可配置快捷键中心——无需离开键盘，即可快速导航、执行操作和切换会话。**

[![语言：简体中文](https://img.shields.io/badge/语言-简体中文-0b84d8?style=for-the-badge)](README.zh.md)
[![Language: English](https://img.shields.io/badge/language-English-0b84d8?style=for-the-badge)](README.md)

![版本](https://img.shields.io/badge/版本-v0.1.0-f26b38?style=for-the-badge)
[![许可证：MIT](https://img.shields.io/badge/许可证-MIT-e6c700?style=for-the-badge)](LICENSE)
![Node.js](https://img.shields.io/badge/node.js-%3E%3D22.19-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![DSH Web 插件](https://img.shields.io/badge/DSH-Web_插件-6c5ce7?style=for-the-badge)

[✨ 功能](#功能) · [🖼️ 图片示例](#图片示例) · [⌨️ 默认快捷键](#默认快捷键) · [🚀 安装](#安装到-dsh-web) · [🛠️ 开发验证](#开发验证) · [📄 许可](#许可与来源)

</div>

> **六个高频操作，一个原生 DSH 面板**——集中查看、自定义和恢复快捷键，所有偏好仅保存在当前浏览器中。

## 功能

- 默认快捷键统一为 `Mod+Key`：macOS 的 Mod 是 Command，Windows/Linux 是 Ctrl；用户修改时可使用任意修饰键组合。
- macOS 使用 `Command+K`，其他平台使用 `Ctrl+K` 打开快捷键中心。
- 可在 DSH 原生“设置 → 快捷键”Tab 中查看、搜索和管理全部快捷键。
- 跟随 DSH 中英文设置即时切换，包括已打开的快捷键中心和操作状态提示。
- 无需鼠标即可聚焦输入框、新建会话、打开设置及前后切换会话。
- 点击快捷键中心里的任意按键组合，然后直接按下新组合即可重新绑定。
- 可逐项清空覆盖值，或一次清空全部覆盖值，恢复当前平台默认快捷键。
- 检测并拒绝重复绑定，避免一个快捷键静默覆盖另一个操作。
- 配置仅保存在当前浏览器来源，不新增服务端数据或凭据。
- 可通过 DSH 原生 `/shortcuts` 命令打开同一面板。
- 插件卸载时会清理全局监听器、样式和 DOM 节点。

## 图片示例

![DSH 快捷键设置示例](docs/images/dsh-shortcut-settings.png)

## 默认快捷键

| 操作 | macOS | Windows/Linux |
|---|---|---|
| 打开快捷键中心 | `Command+K` | `Ctrl+K` |
| 聚焦输入框 | `Command+F` | `Ctrl+F` |
| 新建会话 | `Command+N` | `Ctrl+N` |
| 打开设置 | `Command+,` | `Ctrl+,` |
| 上一个会话 | `Command+Up` | `Ctrl+Up` |
| 下一个会话 | `Command+Down` | `Ctrl+Down` |

## 开发验证

```sh
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

## 安装到 DSH Web

在本仓库目录执行：

```sh
dsh plugin --profile web add "link:$(pwd)"
dsh --profile web
```

该插件是独立 Cordis bundle。Host 侧不保存状态，浏览器侧通过 DSH 标准 client channel 加载，注册原生 `settings.section`，并使用 `sessions`、`commandUi`、`slots` 和 `locale` 服务。

0.2.0 版本面向 DSH 0.1.6 及以上版本，不再注入已经移除的 `@deepseek-ai/dsh-client-runtime` 聚合包，而是分别注入会话控制器、命令 UI、渲染器、设置、基础组件和多语言模块。

“新建会话”和“打开设置”会触发当前可见的 DSH 原生按钮。如果后续 DSH 修改了按钮文案，需要同步更新 `src/shortcut/actions.ts` 中的匹配规则。

## 许可与来源

MIT。Bundle 结构和生命周期处理参考了 DSH Spotlight，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
