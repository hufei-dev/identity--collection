import { addSkins, limit, skinById, templateFor, normalizeBudget } from './model'

const key = 'manor.collection.v1'

export function readLibrary() {
  const saved = uni.getStorageSync(key) || {}
  return {
    activeId: typeof saved.activeId === 'string' ? saved.activeId : '',
    drafts: Array.isArray(saved.drafts) ? saved.drafts : [],
    history: Array.isArray(saved.history) ? saved.history : [],
    favorites: Array.isArray(saved.favorites) ? saved.favorites.filter(id => skinById[id]) : []
  }
}

export function updateLibrary(change) {
  // 每次操作都先读最新缓存，避免不同页面覆盖对方的修改。
  const library = readLibrary()
  change(library)
  uni.setStorageSync(key, library)
  return library
}

export function makeDraft(templateId, source) {
  const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9)
  const draft = source ? JSON.parse(JSON.stringify(source)) : { items: [], budget: '', note: '' }
  return { ...draft, id, templateId: templateFor(templateId).id, updatedAt: Date.now() }
}

export function saveDraft(draft) {
  const saved = { ...draft, updatedAt: Date.now() }
  updateLibrary(library => {
    library.drafts = [saved, ...library.drafts.filter(item => item.id !== saved.id)]
    library.activeId = saved.id
  })
  return saved
}

export function currentDraft(library) {
  return library.drafts.find(item => item.id === library.activeId) || library.drafts[0]
}

export function appendToDraft(draftId, ids) {
  const library = readLibrary()
  const original = library.drafts.find(draft => draft.id === draftId)
  if (draftId && !original) throw new Error('草稿已删除')
  const draft = original || currentDraft(library) || makeDraft('manor')
  const items = addSkins(draft.items, ids)
  const added = items.length - draft.items.length
  const skipped = ids.some(id => skinById[id] && !items.some(item => item.skinId === id))
  // 筛选和编辑页通过同一个草稿 ID 读取刚保存的条目。
  const saved = saveDraft({ ...draft, items })
  return { draft: saved, added, skipped, limit }
}

export function toggleFavorite(id) {
  return updateLibrary(library => {
    library.favorites = library.favorites.includes(id)
      ? library.favorites.filter(value => value !== id)
      : [...library.favorites, id]
  }).favorites
}

export function snapshot(draft) {
  return { ...draft, budget: normalizeBudget(draft.budget), items: draft.items.map(item => ({ ...item })) }
}

export function recordExport(draft) {
  const exported = makeDraft(draft.templateId, snapshot(draft))
  updateLibrary(library => {
    library.history = [exported, ...library.history].slice(0, 40)
  })
}

export function formatDate(timestamp) {
  const date = new Date(timestamp)
  const pad = value => String(value).padStart(2, '0')
  return date.getFullYear() + '.' + pad(date.getMonth() + 1) + '.' +
    pad(date.getDate()) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes())
}

export function storageError() {
  uni.showToast({ title: '本地存储失败，请检查可用空间', icon: 'none' })
}
