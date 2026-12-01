# Windows V1.2.0 安装、分组开关和回退

## 1. 查一下能否安装

先从[原作者 V1.2.0](https://github.com/BabyBus2022/cabin-world/releases/tag/V1.2.0)准备完整的 Windows 版。目录应有 `CabinWorld.exe`、`CabinWorld.engine.pck`、`editable/manifest.json` 和 `runtime/node.exe`。已有改版时，最好保留与当前游戏一致的可编辑资源；安装器识别作者 V1.2.0 可编辑资源和已知公开版；本地重新打包的 PCK 不必与原版整包哈希一致。

1. 关闭游戏和正在连接这个游戏的 AI Bridge；备份现有存档，已有重要自改资源和 Bridge 设置的，也把它们单独留一份。
2. 将 ZIP 解压到**游戏目录外**。如果同时下载了 SHA-256 校验记录，可以用 `Get-FileHash -Algorithm SHA256` 计算 ZIP 的哈希再核对。
3. 在解压后的包根打开 PowerShell。把下面的示例路径换成游戏所在目录；能通过 `Check` 再装。

```powershell
$game = 'D:/Games/CabinWorld'
powershell -NoProfile -ExecutionPolicy Bypass -File .\bin\install.ps1 -Game "$game" -Action Check
```

**fit.5 合集升级：** 关闭游戏和 Bridge，使用 fit.6 的 `Check`，通过后不带 `-Group` 执行 `Install`，保留当前所装组及其启停状态。升级沿用首次安装的备份链；fit.6 的 `Rollback` 结束整条安装链，回到首次安装前的游戏，不会退回 fit.5。想保留可随时切回的 fit.5，请更新前单独备份。

**更早的 fit.2–fit.4 合集：** 如新版能识别旧版，仍可在兼容检查后升级；沿用旧版兼容的记录与回退行为。想直接改为按组安装，建议先用原版安装器回退，再选组安装 fit.6。**已装独立宠物包**请先用旧包正常回退，再装本版；不要用合集覆盖独立包回执。

## 2. 选择一个、两个或全部安装

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\bin\install.ps1 -Game "$game" -Action Install
```

全新安装时，不传 `-Group` 就安装三组。在当前 PowerShell 窗口，下面分别演示检查并安装单组、之后加装另一组。组名是 `Food`、`Fishing` 和 `Pets`；可传逗号分隔的组合，例如 `-Group Food,Fishing`。只写所选组的资源与必要共用代码。

```powershell
Set-ExecutionPolicy -Scope Process Bypass
& .\bin\install.ps1 -Game $game -Action Check -Group Pets
& .\bin\install.ps1 -Game $game -Action Install -Group Pets
& .\bin\install.ps1 -Game $game -Action Install -Group Food
& .\bin\install.ps1 -Game $game -Action Uninstall -Group Food
```

完成后按原游戏入口启动。AI 住户按 [AI 接入说明](README-AI.md) 使用标准 Bridge；自己操作无需配置 AI。

## 3. 想玩哪个组就打开哪个组

| 显示名 | `-Group` | 组件 |
| --- | --- | --- |
| 更多的食物和种植 | `Food` | `more-food`、`otherworld-market` |
| 钓鱼冒险 | `Fishing` | `fishing-adventure`、`player-fishing` |
| 宠物陪伴 | `Pets` | `pet-companion` |

例如只想先关闭宠物陪伴，退出游戏和桥后执行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\bin\install.ps1 -Game "$game" -Action Status
powershell -NoProfile -ExecutionPolicy Bypass -File .\bin\install.ps1 -Game "$game" -Action Disable -Group Pets
# 想重新启用时：
powershell -NoProfile -ExecutionPolicy Bypass -File .\bin\install.ps1 -Game "$game" -Action Enable -Group Pets
```

`Enable` / `Disable` 临时切换已安装模块；`Uninstall -Group Pets` 才从游戏撤回该组补丁与文件。两种操作都保留存档。停用宠物组时用原版照顾入口，扩展设置和宠物同步停止；食物和钓鱼其他组照常。如果外接方已经接管宠物，先按[同步说明](docs/pet-sync-v2.md#外部宿主怎么接管)交还，再停用。鱼获分切、用鱼获下厨等跨组玩法需要食物和钓鱼都启用。

## 4. 完整撤回本次安装

保留安装回执和安装器备份；运行回退前退出游戏和桥。已在游戏里发展的当前进度请留在现有存档里。安装与回退会合并能独立定位的改动。脚本按修改块合并，Bridge 的 catalog 按物件与动作 ID 合并。收礼、茶桌、二楼按钮等自改只要未与补丁改到同一段就能保留；真正碰撞会在写入前给出文件与代码块。只有编译版脚本且无法核对源稿、未知二进制覆盖等情况会拒绝，建议保留相应的可编辑源码。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\bin\install.ps1 -Game "$game" -Action Rollback
```

这里的 `Rollback` 用本合集的装前记录撤回安装。不要把它和旧版分享框架的 `patch.mjs restore` 混用。手工补丁、你自己保存的 Bridge 配置、模型权重和现有存档需要按各自的备份管理。


## 只装独立宠物包

从 Release 选择 `CabinWorldFit-v1.2.0-fit.6-pets.zip`，在**独立包解压目录**执行上面的 `Check`、`Install` 和 `Rollback` 命令；开关只提供 `Pets`。合集已包含宠物，不在同一游戏目录叠装。要从任一包改用另一种，先退出游戏和桥，并用原包的 `Rollback` 撤回原安装，然后用新包 `Check`。

安装后去清溪村宠物角领养，在宠物身边按交互键照顾它。可在游戏设置「宠物」选择规则、内置 Agent 或外部接管，具体见[宠物模型说明](docs/pet-agent.md)。模型设置与密钥留在各自本机，两个包都不附带模型权重。
