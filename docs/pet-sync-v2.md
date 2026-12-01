# 宠物提醒和外部宿主接管

## 入住 AI 怎么了解宠物

标准 Bridge 和原版 MCP 都可以调用 `cabin_look` / `cabin_status`，在 `petCompanion.pets` 查到宠物。旧字段仍可使用。`following` 表示开了跟随；`followState` 的值为 `off`、`enabled`（已开，未观察到靠近）、`approaching`（正在实际接近）、`beside`（已到主人身边）。`currentAction` 是画面已观察到的动作；看不到时可为 `unobserved`。`lastBehavior` 是最近一条已完成行为或互动，不把出发写成到达。轮询不会叫宠物跑一次模型。

用 `cabin_use` 查询 `qx_pets` 的 `pet_sync_events`，`item` 传入字符串形式的 `{"v":1,"petId":"1","after":0}`。也可以用 [pet-events.mjs](../CabinWorldFit/pet-events.mjs) 的 `petSync` 或 `watchPet`。

- `events` 给状态展示和记录；**只有 `notifications` 可以主动叫醒主人 AI 处理照料**。主动逛逛、玩玩具和互动回复都只进入历史。
- 按每只宠物保存 `cursor`；按 `eventId` 去重。一次互动的 `rootId` 相同；`phase:"closing"` 是收尾，不再开新对话。两个读取端在同一个应用里使用共享的游标和去重记录。
- 忙碌或睡觉期间，待提醒最多每宠一条，持续饿时平时最多每 10 分钟提醒一次。吃饱即取消。游标过期时使用 `reset:true` 返回的 `snapshot`，从新游标继续，别补发历史提醒。

## 外部宿主怎么接管

默认由游戏照料。若要让另一个程序长期照料某只宠物，在游戏设置的「宠物」里为那只宠物生成独立凭据。复制宠物 UID 和凭据，交给该程序安全保存。游戏只留凭据的散列。普通 Bridge token 不能远程签发凭据，也不能写已配对宠物的状态。

v1 的名单、状态和事件接口仍可读；旧的住户身份写入已关闭。若旧版本已有外部接管，先在设置里配对，再用 `sync` 续接，或在同一设置里收回。其他宠物可照常使用游戏规则或内置 Agent。

同机宿主通过 `bridge.json` 找 Bridge 端口，以宠物凭据作为 `Authorization: Bearer …`，向 `POST /v2/pet-sync` 发送 JSON。不要把凭据放到 URL、命令行日志或提示词。所有请求都带 `uid`。

| `op` | 输入 | 结果 |
| --- | --- | --- |
| `read` | 只有 `op` 与 `uid` | 最新快照、接管世代 `generation`、状态版本 `revision`、待处理互动、是否还有演出会话 |
| `events` | `uid` 与事件游标 `after` | `batch` 中的行为和互动记录；按 `requestId` 查演出结果。不需要入住 AI 的令牌，不转发主人提醒 |
| `takeover` | 写入字段 + `state` | 接管并开启新世代；返回临时 `session` |
| `sync` | 写入字段 + `state` | 以最新完整状态替换旧状态，并续期演出会话 |
| `perform` | 写入字段 + `session`、`action`、`target`，可选 `intentSeq` | 请求一次在场演出；`queued` 表示已排队，实际结果看事件 |
| `release` | 写入字段 | 交回游戏照料，立即换世代，清空原会话和旧互动 |

写入带 `generation`、`ifRevision`、`requestId`。使用 `g<generation>-r<ifRevision>-<自选唯一串>` 作为请求 ID。丢响应时原样重试；旧版本已过窗口时用 `read` 核对，版本冲突时先更新快照。相同请求 ID 与不同内容会被拒绝；旧世代不能继续写。生理快照为 `state:{energy,satiety,bond,resting}`（三个数为 0–100，`resting` 是布尔值）。不要发送长期记忆、位置、背包或历史动作。

接管后只有宿主推进生理状态；地图位置、路径、动画和背包仍由游戏裁决。关游戏后宿主继续运行，回来用全新的 `sync` 补最新快照即可。45 秒未续期只暂停外部演出，不自动开启第二套大脑；没有网络也可在游戏内收回并撤销原凭据。演出可请求走到主人身边（`move / owner`），或在当前位置/主人身边做允许的动作；不接受坐标、台词或越权目标。跨地图或未满足物理条件的动作不会当作完成。

**外部模式的喂食只登记 `pending_inventory`**。不会扣游戏背包，宠物没有吃到，也不能把这条登记当成已完成演出。未来可据此接入库存确认。

## 最短接管流程

1. 在游戏设置里为一只宠物配对。宿主用自己的安全存储保存该 UID 与专用凭据。
2. 用 `{"op":"read","uid":"<宠物 UID>"}` 取当前世代和版本。从游戏的 `bridge.json` 读取端口，但鉴权使用宠物凭据。
3. 例如，若读到 `generation:0`、`revision:1`，可向同一路径发送（用实际读到的值）：

   ```json
   {
     "op": "takeover",
     "uid": "<宠物 UID>",
     "generation": 0,
     "ifRevision": 1,
     "requestId": "g0-r1-first",
     "state": {"energy": 70, "satiety": 60, "bond": 30, "resting": false}
   }
   ```

4. 把回执里的世代、版本和会话用于后续请求；要保持演出，须在 45 秒内续同步。断开后用最新快照 `sync`，不要重放期间的动作。响应丢失时重试原请求。遇到 `stale_generation` 或 `revision_conflict` 时先读快照；遇到 `stale_session` 时先同步。结束时发送 `release`。外部程序不可用时，可在游戏设置里按宠物「收回并撤销凭据」。

[返回 AI 接入说明](../README-AI.md) · [玩家快速开始](../QUICKSTART.md)
