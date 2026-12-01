import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as pause} from 'node:timers/promises'

const usage = '用法：node CabinWorldFit/pet-events.mjs --data <游戏数据目录> [--actor <住户 ID>] [--pet <宠物编号> [--after <游标>]]\n不写 --pet 时列出宠物；写 --pet 时读状态，传 --after 0 开始拉取事件。'

async function main() {
  const args = process.argv.slice(2)
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage)
    return
  }
  const options = new Map()
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i + 1]
    if (!['--data', '--pet', '--actor', '--after'].includes(key) || !value || value.startsWith('--') || options.has(key)) throw Error(usage)
    options.set(key, value)
  }
  const data = options.get('--data'), petId = options.get('--pet')
  if (!data || (petId && petId.length > 64) || (!petId && options.has('--after'))) throw Error(usage)
  const item = {v: 1, petId}
  let use = petId ? 'pet_sync_read' : 'pet_sync_list'
  if (options.has('--after')) {
    const after = options.get('--after')
    if (!/^\d+$/.test(after) || !Number.isSafeInteger(Number(after))) throw Error('--after 必须是非负整数。')
    item.after = Number(after)
    use = 'pet_sync_events'
  }
  console.log(JSON.stringify(await petSync({data, actor:options.get('--actor'), use, item}), null, 2))
}

export async function petSync({data, actor, use, item, signal}) {
  let bridge, base
  try {
    bridge = JSON.parse((await readFile(path.join(data, 'bridge.json'), 'utf8')).replace(/^\uFEFF/, ''))
    base = new URL(bridge.url)
  } catch {
    throw Error('无法读取游戏数据目录中的 Bridge 运行配置。')
  }
  if (!['http:', 'https:'].includes(base.protocol) || !/^(?:localhost|127\.0\.0\.1|\[::1\])$/.test(base.hostname) || base.username || base.password || typeof bridge.token !== 'string' || !bridge.token) throw Error('需要有效的本机 Bridge 地址和令牌。')
  const endpoint = new URL('/v1/tool', base)
  async function call(name, toolArgs) {
    const response = await fetch(endpoint, {
      method: 'POST', redirect: 'error', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(25000)]) : AbortSignal.timeout(25000),
      headers: {'Content-Type': 'application/json', Authorization: `Bearer ${bridge.token}`},
      body: JSON.stringify({name, arguments: toolArgs}),
    })
    if (!response.ok) throw Error(`Bridge 返回 HTTP ${response.status}。`)
    let body
    try {
      body = await response.json()
    } catch {
      throw Error('Bridge 没有返回有效的 JSON。')
    }
    if (body.status === 'failed' || body.ok === false || body.error) throw Error(String(body.error || body.text || 'Bridge 拒绝请求。').replaceAll(bridge.token, '[已隐藏]'))
    return body
  }
  let result = await call('cabin_use', {object:'qx_pets', use, item:JSON.stringify(item), waitMs:0, ...(actor ? {actor} : {})})
  const deadline = Date.now() + 30000
  while (result.status === 'running') {
    if (Date.now() >= deadline || !result.taskId) throw Error('等待 Bridge 回执超时。')
    await pause(250, undefined, {signal})
    result = await call('cabin_task', {taskId: result.taskId, waitMs: 0, ...(actor ? {actor} : {})})
  }
  const reply = result?.result ?? result
  if (reply?.ok === false || reply?.error) throw Error(String(reply.error || reply.text || '游戏拒绝请求。').replaceAll(bridge.token, '[已隐藏]'))
  if (!reply?.petSync || reply.petSync.v !== 1) throw Error('没有收到版本 1 的宠物同步回执；请检查游戏和宠物组件是否已开启。')
  return JSON.parse(JSON.stringify(reply.petSync).replaceAll(bridge.token, '[已隐藏]'))
}

// The caller persists `cursor` only after handling the whole batch successfully.
export async function watchPet({data, actor, petId, after=0, intervalMs=2000, signal, onBatch}) {
  if (!Number.isSafeInteger(after) || after < 0 || typeof onBatch !== 'function') throw Error('需要有效的事件游标和回调。')
  let cursor = after
  const delivered = new Set()
  try {
    while (!signal?.aborted) {
      const batch = await petSync({data, actor, use:'pet_sync_events', item:{v:1, petId, after:cursor}, signal})
      const notices = batch.reset ? [] : (batch.notifications ?? []);
      batch.notifications = notices.filter(e => e.kind === 'hunger' && e.attention === true && typeof e.eventId === 'string' && !delivered.has(e.eventId));
      if (batch.reset || batch.events?.length || batch.notifications.length) await onBatch(batch);
      for (const e of batch.notifications) delivered.add(e.eventId);
      while (delivered.size > 48) delivered.delete(delivered.values().next().value);
      cursor = batch.cursor
      await pause(Math.max(1000, intervalMs), undefined, {signal})
    }
  } catch (error) {
    if (error.name !== 'AbortError' || !signal?.aborted) throw error
  }
  return cursor
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(`宠物同步：${error.message}`)
    process.exitCode = 1
  })
}
