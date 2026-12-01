# 宠物外接同步（版本 1）

一般养宠物不需要配置此接口。宠物默认由游戏照料。若你维护自己的宠物服务，可以用原版 Bridge 的住户身份读取宠物状态、拉取事件。示例不依赖特定 AI 平台。

## 发现与读取

标准 Bridge 或 MCP 的 `cabin_look`、`cabin_status` 返回 `petCompanion`，`cabin_game_context` 返回 `live.petCompanion`。DSH、AstrBot 等只要接的是同一个 Bridge 就能读到。名单里的每只宠物都带名字（未命名的会显示品种或编号）、状态、是否开启跟随、`hungry`、饱腹、体力和当前游标；`count:0` 表示尚未领养。组件停用时不加这一字段；`available:false` 表示这次暂时没读到。

专用调用沿用 `cabin_use`，`object` 是 `qx_pets`。带参数时，`item` 是 **JSON 编码后的字符串**。`pet_sync_list` 不必填 `item`；`pet_sync_read` 需要协议版本和宠物编号。只读接口由原 Bridge 认证，不需要额外授权文件，也不占用住户的活动栏：

```json
{"object":"qx_pets","use":"pet_sync_read","item":"{\"v\":1,\"petId\":\"17\"}"}
```

直接读取返回 `petSync`：包括 `petId`、`bornAt`、`kind`、`breed`、`name`、状态由谁维护（`authority`）、写入版本（`revision`）、事件游标（`cursor`）以及 `state`（含 `hungry`、`following`、`away`、`status`）。`following` 表示跟随开关已开启；宠物当前也可能在休息或外出。

## 拉取事件

以 `use: "pet_sync_events"` 发送 `item`：`{"v":1,"petId":"17","after":0}`。处理 `petSync.events` 后保留返回的 `cursor`，下一次把它当作 `after`。常见事件：

| `kind` | 表示 |
| --- | --- |
| `state` | 外接方提交了状态或切换照料权限，附版本和权限 |
| `intent` | 玩家或住户发起一项互动，等外接方处理；有发起者、动作和可选反应 ID |
| `reaction` | 游戏或外接方完成互动，有 `receipt`（动作、拟声、客观描述和状态）；外接回执另带 `intentSeq` |
| `refinement` | 游戏收到及时且合规的模型选择，更新了同一次互动的反应；按回执的互动序号识别，别算成第二次互动 |
| `hunger` | 饱腹低于 40 时记 `phase:"started"`，一直饿则每隔至少 10 分钟记一次 `phase:"reminder"`，附 `petId`、名字、饱腹和动物动作与拟声。宠物不在场时仍可看到饥饿通知，只有实际观察到的动作才附描述和拟声，否则仅提示它饿了。 |
| `hunger_clear` | 饱腹回到 40 或以上，结束这一轮提醒；收到后取消该宠物尚未转发的讨食提醒。 |

每只宠物保留最近 48 条事件。游标超出当前保留范围时返回 `reset:true`、当前 `snapshot` 和 `cursor`；用快照重建状态后，从新游标继续。游戏不发网络回调，由授权客户端主动拉取。附带的只读示例会通过本机 Bridge 读取数据：

```powershell
node .\CabinWorldFit\pet-events.mjs --data "<游戏数据目录>"
node .\CabinWorldFit\pet-events.mjs --data "<游戏数据目录>" --pet 17 --actor "<住户ID>"
node .\CabinWorldFit\pet-events.mjs --data "<游戏数据目录>" --pet 17 --actor "<住户ID>" --after 0
```

要做宠物页的事件回调，可从 [`pet-events.mjs`](../CabinWorldFit/pet-events.mjs) 引入 `watchPet({data, actor, petId, after, signal, onBatch})`。只在有新事件或需要重拉快照时调用 `onBatch(batch)`；处理并持久化成功后才保存 `batch.cursor`。收到中断信号时停止；断连时函数报错，调用方可用上次成功保存的游标重连。同一宠物可用 `petId` 与 `bornAt` 一起识别。游戏关闭后，外部应用可以继续维护自己的数据；游戏重新连接时再通过上述接口同步。

AstrBot 等对话端初次接入时，可以先用名单报告当前有哪几只在饿，再从名单给出的游标继续轮询；这样不会把过去已经喂好的事件重新发一遍。重连时使用最后成功处理的游标，按每只宠物的 `eventId` 去重（旧调用可按宠物编号和 `seq`），转述前以批次最后的状态为准。这里使用宠物自己的事件游标，和通用 `/v1/events` 无关。

v1 保留上述读取与事件接口。新版使用 `notifications` 区分可提醒事项和普通行为；写入、配对和接管见 [pet-sync v2](pet-sync-v2.md)。

[返回 AI 接入说明](../README-AI.md) · [查看动物反应示例](pet-behaviors.md)
