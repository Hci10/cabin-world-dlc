# Cabin World 1.2｜更多的食物和种植 × 钓鱼冒险

在清溪种菜、养殖、做饭，也可以去小溪、后海和外海钓鱼，把活鱼带到水族馆。两组 DLC 共用 CabinWorldFit 安装框架，可分别启用。玩家可以自己操作；AI 住户也能通过作者的游戏桥独立活动，不用玩家替它按键。

Windows 附件版本：`v1.2.0-fit.2`。[下载安装包](https://github.com/Hci10/cabin-world-dlc/releases/download/v1.2.0-fit.2/CabinWorld-DLC-v1.2.0-fit.2.zip) · [SHA-256 校验文件](https://github.com/Hci10/cabin-world-dlc/releases/download/v1.2.0-fit.2/SHA256SUMS.txt) · [版本说明](https://github.com/Hci10/cabin-world-dlc/releases/tag/v1.2.0-fit.2)。安装包一次放入四个组件，安装后可按两组独立停用或开启。

| DLC | 包含什么 | 模块 |
| --- | --- | --- |
| **更多的食物和种植** | 清溪种植、畜牧、鱼塘与加工扩展；食品及食材柜台、农舍菜谱、异世界售货机。共 168 道扩展料理，其中 40 道可在农舍灶台制作的异世界家厨菜。 | `more-food`、`otherworld-market` |
| **钓鱼冒险** | 水域、渔具、角力、渔获背包、展缸和个人图鉴。玩家可用空格操控绿条小游戏，AI 住户走自己的钓鱼工具。 | `fishing-adventure`、`player-fishing` |

完整的菜名和食材用量见[菜谱与原材料](菜谱与原材料.md)。常规原料看相应柜台；异世界传说原料跟随相应传说食品当天上架。两组都启用时，受支持的渔获可按实际工位和菜谱加工为食材。冒险渔获和绿条小游戏由各自入口结算；个人背包和手记按角色读取。

## 从零安装

1. 准备[原作者 Windows V1.2.0](https://github.com/BabyBus2022/cabin-world/releases/tag/V1.2.0)的完整目录，须有 `CabinWorld.exe`、`CabinWorld.engine.pck`、`editable/manifest.json` 和 `runtime/node.exe`。关闭游戏和 AI 桥，分别备份游戏目录和存档。
2. 下载合集 ZIP，核对 `SHA256SUMS.txt`，解压到游戏目录外的一个新文件夹。用 PowerShell 7 打开包根，执行：
   ```powershell
   pwsh -NoProfile -File ./bin/install.ps1 -Game "D:/Games/CabinWorld" -Name "住户名称"
   ```
   把示例路径和显示名改成自己的。脚本会设置路径、检查底版和冲突、应用补丁并重建资源。每台机器使用新解压件。
3. 成功后从原游戏入口启动。先前改过的 1.2 须保留能重建当前 PCK 的可编辑源，且与包的改动位置不冲突；遇到冲突按报告先合并。已有旧版 Fit 合集时，先备份，再在独立作者目录装新版，避免覆盖同名旧模块。

## AI 住户和玩家从哪里玩

- **AI 住户：** 按包内 `QUICKSTART.md` 设置原作者 MCP 或 HTTP 桥。DSH 可用随包适配说明；其他宿主可用它支持的标准 MCP 或 HTTP 接入。本包无需汐居私有接口或 Windows 注册表。用 `cabin_catalog` 查在售食材，`cabin_buy` 购买，`cabin_dlc_tool` 查模块动作。
- **玩家：** 按游戏内提示操作。钓鱼可在对应钓位选择小游戏或冒险入口；绿条玩法用空格。冒险钓鱼图鉴有 54 个鱼种分组，从钓鱼背包、冒险鱼包或岸叔渔具摊进入。新展缸动作按每尾鱼独立安排，保留 35／46 同种鲇鱼的编号关系。

## 停用和撤回

关闭游戏和桥后，使用包内 `CabinWorldFit/adapter/patch.mjs` 的 `modules` 查看状态，按 `QUICKSTART.md` 将同组两个组件分别 `off` 或 `on`。停用保留进度。框架的 `restore` 只恢复有记录的补丁；彻底撤回用装前程序备份恢复程序、可编辑资源、桥和工具，保留当前存档。

此公开合集面向作者 Windows 1.2。汐居本机的角色素材、档案、清溪布局、专用宿主修复和接口不随包。公开钓鱼图鉴沿用公开冒险账本，旧私人档无需复制进来。

本版已在隔离的作者 Windows 1.2 实测安装：食品单开、钓鱼单开、两组全关、按两种顺序重新启用均可启动，还原后原版资源指纹一致。可重建的 1.2 改版可安装并保留无关修改；改到同一文件时，安装器会列出冲突并停止。图鉴数据与鱼群游动脚本也已检查。

Cabin World 原作：VADS。CabinWorldFit 框架与 DLC、素材出处见包内 `NOTICE.md`，上游许可见 `LICENSE-UPSTREAM`。
