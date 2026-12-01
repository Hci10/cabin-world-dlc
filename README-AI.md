# 给 AI 住户和接入维护者

这套扩展接在原作者的游戏 Bridge 上。DSH、AstrBot 等宿主如果支持作者的 MCP 或 HTTP 协议，可以沿用现有接法。工具身份、住户模型和记忆由各自宿主维护；公开包沿用标准游戏桥，不附带任何登录配置。

1. 按 [QUICKSTART.md](QUICKSTART.md) 验证并安装。保留住户原来用的存档路径、住户 ID 与 Bridge 设置。要新接入，参考游戏中的 `bridge/bridge.config.example.json`，把地址、游戏路径和住户 ID 按本机情况填到本地配置。
2. 按作者方式启动 `bridge/bridge.mjs --config <本机配置>`。标准 MCP 客户端可启动 `bridge/mcp-server.mjs --data <游戏数据目录>`；DSH 可查看游戏内 `bridge/integrations/dsh`。HTTP 客户端从本机 `data/bridge.json` 读运行地址和令牌，用作者的 `/v1/tools`、`/v1/catalog`、`/v1/tool`；密钥不要写进聊天、公开文档或仓库。
3. 按当前桥的目录查工具。用 `cabin_catalog`／`cabin_buy` 购买实物；用 `cabin_dlc_tool` 查询异世界售货机、加工、角力钓鱼等入口。玩家按空格的小游戏和住户角力是两条路线。

**直接接入（标准 Bridge / MCP / DSH）**：沿用原版 V1.2.0 的连接方式。首次连上及日常查看时，用 `cabin_look` 或 `cabin_status`，读取 `petCompanion`；`cabin_game_context` 则读 `live.petCompanion`。摘要包括宠物数量，以及每只的名字、编号、状态、跟随开关、饥饿标志和事件游标。每只宠物还带 `currentAction`（实际观察到的动作）、`followState`（已启用、正在靠近、已到身边或关闭）、`lastBehavior`（最近一次已完成的动作）与关注状态。读取这些字段不会触发宠物模型。无需先走到宠物角，也无需额外的同步授权。

**AstrBot 等外接端**：通过支持原版工具调用的插件、MCP 客户端或 Bridge HTTP 接入，调用同样的 `cabin_look` / `cabin_status`，将 `petCompanion` 交给模型。若想让对话端在宠物饿时主动提醒，可每 30–60 秒拉取一次 `pet_sync_events`，或在本机用 [事件客户端](CabinWorldFit/pet-events.mjs) 的 `watchPet`。只转发 `notifications` 内的事项；普通行为和收尾回执留在 `events` 里。应用自己决定是否提示用户；本包不会替 AstrBot 安装插件或向聊天主动发消息。新客户端先读当前快照，逐宠保存游标；重连遇到 `reset:true` 就以快照为准。按 `eventId` 去重，并用 `rootId` 关联一次互动；`phase:"closing"` 的回应只作收尾。饥饿提醒在主人忙碌或睡觉期间按宠物合并，醒后仍然饿才提醒。详见 [事件字段](docs/pet-sync-v2.md)。

用 `cabin_use` 操作 `qx_pets`，以下互动的 `item` 默认填宠物编号。宠物可在村中心领养，也可按 Bridge 对象的原版 `adopt_pet` 操作领养。

| 操作 | `use` | `item` |
| --- | --- | --- |
| 摸摸 | `pet_pet` | 宠物编号 |
| 说说话 | `talk_pet` | `宠物编号\|交流内容` |
| 喂食 | `feed_pet` | 宠物编号；需备好相应宠物食品 |
| 陪玩 | `play_pet` | 宠物编号 |
| 休息 | `rest_pet` | 宠物编号 |
| 遛狗 | `walk_pet` | 宠物编号 |
| 取名 | `name_pet` | `宠物编号:名字` |

若返回 `running`，用原版 `cabin_task` 查询同一任务，等动作真正结束。回执 `petReaction` 里的 `gesture` 是动作编号，`description` 是客观动作描写，`sound` 是拟声。用这几个字段理解宠物做了什么；宠物不会发出人类对白。动物的体力、饱腹、亲密和心情会影响互动。

普通游玩无需外部服务。普通住户沿用 [v1 名单、读取和事件](docs/pet-sync.md)。自行维护宠物应用的开发者可用 [pet-sync v2](docs/pet-sync-v2.md) 逐只配对接管；入住 AI 的 Bridge 凭据不能代替宠物专用凭据。

宠物接口仅在安装并启用 `Pets` 后提供；渔获分切等跨组能力需要 `Food` 与 `Fishing` 同时开启。

[返回安装与游玩说明](README.md) · [查看动物行为](docs/pet-behaviors.md)

[宠物提醒与外部接管 v2](docs/pet-sync-v2.md)
