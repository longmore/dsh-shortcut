# DSH Shortcut

简体中文 | [English](README.md)

一个属于 DSH的 可配置快捷键插件。

## 功能

- macOS 使用 `Command+Shift+K`，其他平台使用 `Ctrl+Shift+K` 打开快捷键中心。
- 可在 DSH 原生“设置 → 快捷键”Tab 中查看、搜索和管理全部快捷键。
- 跟随 DSH 中英文设置即时切换，包括已打开的快捷键中心和操作状态提示。
- 无需鼠标即可聚焦输入框、新建会话、打开设置及前后切换会话。
- 点击快捷键中心里的任意按键组合，然后直接按下新组合即可重新绑定。
- 可逐项清空覆盖值，或一次清空全部覆盖值，恢复当前平台默认快捷键。
- 检测并拒绝重复绑定，避免一个快捷键静默覆盖另一个操作。
- 配置仅保存在当前浏览器来源，不新增服务端数据或凭据。
- 可通过 DSH 原生 `/shortcuts` 命令打开同一面板。
- 插件卸载时会清理全局监听器、样式和 DOM 节点。

## 默认快捷键

| 操作 | macOS | Windows/Linux |
|---|---|---|
| 打开快捷键中心 | `Command+Shift+K` | `Ctrl+Shift+K` |
| 聚焦输入框 | `Command+Option+F` | `Ctrl+Alt+F` |
| 新建会话 | `Command+Option+N` | `Ctrl+Alt+N` |
| 打开设置 | `Command+Option+,` | `Ctrl+Alt+,` |
| 上一个会话 | `Command+Option+Up` | `Ctrl+Alt+Up` |
| 下一个会话 | `Command+Option+Down` | `Ctrl+Alt+Down` |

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

“新建会话”和“打开设置”会触发当前可见的 DSH 原生按钮。如果后续 DSH 修改了按钮文案，需要同步更新 `src/shortcut/actions.ts` 中的匹配规则。

## 许可与来源

MIT。Bundle 结构和生命周期处理参考了 DSH Spotlight，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
