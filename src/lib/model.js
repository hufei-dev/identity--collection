const skins = require('../data/skins.json')
const templates = require('../data/templates.json')
const skinById = Object.fromEntries(skins.map(skin => [skin.id, skin]))
const limit = 24
const officialUrl = 'https://id5.cbg.163.com/'

function templateFor(id) {
  return templates.find(template => template.id === id) || templates[0]
}

function findSkins(options = {}) {
  const { side = '', role = '', rarity = '', query = '' } = options
  const keyword = query.trim().toLowerCase()
  return skins.filter(skin => (!side || skin.side === side) &&
    (!role || skin.role === role) && (!rarity || skin.rarity === rarity) &&
    (skin.name + ' ' + skin.role).toLowerCase().includes(keyword))
}

function normalizeBudget(value) {
  const amount = String(value).trim()
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) return ''
  return String(Number(amount))
}

function addSkins(items, ids) {
  const known = new Set(items.map(item => item.skinId))
  return items.concat([...new Set(ids)]
    .filter(id => skinById[id] && !known.has(id))
    .slice(0, Math.max(0, limit - items.length))
    .map(skinId => ({ skinId, required: true })))
}

function moveItem(items, index, offset) {
  const next = index + offset
  if (index < 0 || index >= items.length || next < 0 || next >= items.length) return items
  const result = items.slice()
  const [item] = result.splice(index, 1)
  result.splice(next, 0, item)
  return result
}

function skinGroups(items) {
  const required = []
  const optional = []
  items.forEach(item => {
    const skin = skinById[item.skinId]
    if (skin) (item.required ? required : optional).push(skin)
  })
  return { required, optional }
}

function filterText(draft) {
  const { required, optional } = skinGroups(draft.items)
  const list = skins => skins.map(skin => skin.role + ' · ' + skin.name).join('、') || '无'
  return [
    '第五人格藏宝阁筛选参考（演示数据）',
    '预算上限：' + (draft.budget ? '¥' + draft.budget : '未设置'),
    '必带：' + list(required),
    '选带：' + list(optional),
    ...(draft.note.trim() ? ['备注：' + draft.note.trim()] : [])
  ].join('\n')
}

module.exports = { skins, templates, skinById, limit, officialUrl, templateFor, findSkins, normalizeBudget, addSkins, moveItem, skinGroups, filterText }
