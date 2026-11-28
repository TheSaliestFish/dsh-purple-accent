# dsh-purple-accent

给 DeepSeek Harness 的**推理强度滑块**换上 Claude / Codex 家族的紫色。只改滑块，不动别处。

## 为什么只改滑块

Claude Style 皮肤从共享 token `--dsw-alias-brand-primary` 派生滑块颜色——但同一个 token
也是按钮、链接、焦点环的主题色。在 `body` 层覆盖它会**把整个界面的强调色一起改掉**。

本项目改的是**滑块容器上的局部变量**（`--dsh-claude-effort-ramp`，由
`--dsh-claude-effort-low/high` 混色得到）。元素级声明按级联规则胜过 `body` 继承，
所以既不需要和皮肤打选择器权重战，也不会波及滑块以外的任何元素。

元素级规则额外带了一个 `html` 祖先，确保即使皮肤自己的样式表在本插件的 `<style>`
之后加载，也仍然压得住皮肤里的 `!important` 规则。

## 兼容性说明

`<style>` 节点带 `data-plugin` 属性。客户端模块加载器会接管**没有**这个属性的 `<style>`
节点，并在插件 bundle 卸载时删除它们——带上属性才不会被误删。

## 依赖

- **DSH** `>= 0.2.2-0`
- **`dsh-claude-style`** 皮肤（本插件改的是该皮肤的滑块变量）

## 安装

```powershell
# 1) 关 DSH
Get-Process 'DeepSeek Harness' -ErrorAction SilentlyContinue | Stop-Process -Force

# 2) 放进 profile 的两份副本（file: 依赖是复制不是软链）
$prof = "$env:USERPROFILE\.dsh\profiles\desktop"
robocopy . "$prof\vendor\dsh-purple-accent"        /E /XD node_modules .git
robocopy . "$prof\node_modules\dsh-purple-accent"  /E /XD node_modules .git

# 3) profile 的 package.json 两处都加
#    dependencies: "dsh-purple-accent": "file:vendor/dsh-purple-accent"
#    dsh.profile.bundles: "dsh-purple-accent"

# 4) 装依赖并重启
cd $prof
$pnpm = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\pnpm\bin\pnpm.cjs"
node $pnpm install
```

改 `lib/client.js` 走 500ms 热更，不需要重启。

## 许可证

[Apache-2.0](LICENSE)
