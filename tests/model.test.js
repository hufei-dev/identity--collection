const test = require('node:test')
const assert = require('node:assert/strict')
const { skins, templates, findSkins, addSkins, moveItem, normalizeBudget, filterText, limit } = require('../src/lib/model')

test('演示数据 ID 唯一，且每张图片都在项目内', () => {
  const { existsSync } = require('node:fs')
  const { join } = require('node:path')
  assert.equal(new Set(skins.map(skin => skin.id)).size, skins.length)
  assert.equal(templates.length, 4)
  for (const image of [...skins.map(skin => skin.image), ...templates.map(template => template.cover)]) {
    assert.ok(existsSync(join(__dirname, '../src', image)), image)
  }
})

test('阵营、角色、品质和名称条件可叠加', () => {
  const results = findSkins({ side: '监管者', role: '红蝶', rarity: '稀世', query: ' 绯夜 ' })
  assert.deepEqual(results.map(skin => skin.id), ['geisha-1'])
  assert.deepEqual(findSkins({ side: '求生者', role: '红蝶' }), [])
})

test('多选去重，跳过未知 ID，保留原有选择状态', () => {
  const old = [{ skinId: 'doctor-1', required: false }]
  const next = addSkins(old, ['doctor-1', 'gardener-1', 'invalid', 'gardener-1'])
  assert.deepEqual(next, [...old, { skinId: 'gardener-1', required: true }])
  assert.equal(addSkins(next, skins.map(skin => skin.id)).length, limit)
})

test('调整顺序不会改变原数组，也不会越界', () => {
  const items = addSkins([], ['doctor-1', 'ripper-1', 'seer-1'])
  assert.deepEqual(moveItem(items, 1, -1).map(item => item.skinId), ['ripper-1', 'doctor-1', 'seer-1'])
  assert.equal(moveItem(items, 0, -1), items)
  assert.equal(moveItem(items, -1, 1), items)
  assert.equal(items[0].skinId, 'doctor-1')
})

test('预算限制和可复制筛选条件', () => {
  for (const input of ['', '0', '-1', '1.234', 'NaN', '1e6', '123456789']) {
    assert.equal(normalizeBudget(input), '')
  }
  assert.equal(normalizeBudget(' 01500.50 '), '1500.5')
  const text = filterText({
    budget: '1500.5', note: ' 请留言 ',
    items: [{ skinId: 'gardener-1', required: true }, { skinId: 'geisha-1', required: false }]
  })
  assert.match(text, /预算上限：¥1500\.5/)
  assert.match(text, /必带：园丁 · 暮色花房/)
  assert.match(text, /选带：红蝶 · 绯夜舞宴/)
  assert.match(text, /备注：请留言/)
})
