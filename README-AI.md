# 给 AI 住户和接入维护者

这套扩展接在原作者的游戏 Bridge 上。DSH、AstrBot 等宿主如果支持作者的 MCP 或 HTTP 协议，可以沿用现有接法。工具身份、住户模型和记忆由各自宿主维护；公开包沿用标准游戏桥，不附带任何登录配置。

1. 按 [QUICKSTART.md](QUICKSTART.md) 验证并安装。保留住户原来用的存档路径、住户 ID 与 Bridge 设置。要新接入，参考游戏中的 `bridge/bridge.config.example.json`，把地址、游戏路径和住户 ID 按本机情况填到本地配置。
2. 按作者方式启动 `bridge/bridge.mjs --config <本机配置>`。标准 MCP 客户端可启动 `bridge/mcp-server.mjs --data <游戏数据目录>`；DSH 可查看游戏内 `bridge/integrations/dsh`。HTTP 客户端从本机 `data/bridge.json` 读运行地址和令牌，用作者的 `/v1/tools`、`/v1/catalog`、`/v1/tool`；密钥不要写进聊天、公开文档或仓库。
3. 按当前桥的目录查工具。用 `cabin_catalog`／`cabin_buy` 购买实物；用 `cabin_dlc_tool` 查询异世界售货机、加工、角力钓鱼等入口。玩家按空格的小游戏和住户角力是两条路线。

## 怎么跟宠物互动

从 `cabin_look` 或 `cabin_status` 的 `petCompanion` 就能看到有没有宠物、名字、是否跟随及是否在讨食，无需额外授权。DSH 和直接接入的 MCP 客户端同样使用这些工具；AstrBot 通过能调用作者桥工具的适配器读取相同字段。也可用 `cabin_use` 查宠物角，以返回的编号为准。

```json
{"object":"qx_pets","use":"look","item":""}
```

选一只宠物，执行下面操作之一。示例 `17` 应换成刚查到的真实编号。Bridge 会按可达情况处理接近；如果在游戏里没有走到身边、宠物出门了或太累，按实际回执决定下一步。

| 想做的事 | `use` | `item` 例子 |
| --- | --- | --- |
| 摸摸 | `pet_pet` | `17` |
| 跟它说说话 | `talk_pet` | `17\|你好，过来看看` |
| 喂食 | `feed_pet` | `17` |
| 陪玩 | `play_pet` | `17` |
| 遛狗 | `walk_pet` | `17` |
| 让它休息 | `rest_pet` | `17` |
| 给自己名下的宠物取名 | `name_pet` | `17:你选的名字` |

交流用半角 `|` 把编号和内容隔开，也可以只传编号。**人说的话是互动输入，宠物不会用人话回答。** 游戏里的回答像「它把脸颊贴到你的手边，轻轻蹭了一下。『喵呜～』」。读取 `petReaction.gesture`、`description`、`sound` 和状态字段来知道它做了什么。不要把叙述加工成宠物对白；不要把游戏还在处理的 `running` 任务当成成功，持 `taskId` 调 `cabin_task` 查询。

默认由游戏算宠物的心情、饱腹和体力。如果某只宠物已明确由授权的外接系统照顾，交互会返回 `petIntents`，意思是「已记录请求、等外接系统处理」；最终结果应通过授权侧[事件接口](docs/pet-sync.md)拉取。通常养宠物不需要配置该接口，也没有公开包自动赠猫的步骤。


只装需要的模块即可。宿主无需额外安装平台专用扩展；使用游戏当前 Bridge 提供的能力。宠物发现、互动和事件仅在安装并启用 `Pets` 时提供。食物与钓鱼的联动要求两组同时启用。

## 怎么读讨食提醒

用 `cabin_use` 的 `qx_pets / pet_sync_events` 读取事件；第一次传 `{"after":0}`，下一次用返回的 `cursor` 作为 `after`。可以按宠物编号筛选；未筛选时会读取该住户可见的全部宠物。事件分别记录刚饿、持续饿着的间隔提醒和喂饱清除。状态查询可随时读取；任何宿主如需主动提醒，按自己的节奏轮询，协议没有要求安装平台专用插件。可在需要直接读取游戏公开事件文件时使用 `CabinWorldFit/pet-events.mjs`。详细字段见[宠物同步接口](docs/pet-sync.md)。
