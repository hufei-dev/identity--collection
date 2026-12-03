<template>
  <view class="shell tab-shell catalog-shell">
    <button v-if="draftId" class="text-link" @tap="back">‹ 返回编辑</button>
    <text class="kicker">庄园收号图鉴</text>
    <text class="title page-title">皮肤图鉴</text>
    <text class="muted small">演示皮肤名称和占位图，供制作流程体验。</text>
    <view class="section">
      <input v-model="query" class="field" placeholder="搜索皮肤或角色名称" confirm-type="search" />
      <view class="segmented">
        <button v-for="sideName in sides" :key="sideName" class="segment" :class="{ active: side === sideName }" @tap="changeSide(sideName)">{{ sideName }}</button>
      </view>
      <view class="actions pickers">
        <picker class="picker" :range="roles" :value="roleIndex" @change="changeRole">
          <view class="field picker-label">{{ roles[roleIndex] }} ▾</view>
        </picker>
        <picker class="picker" :range="rarities" :value="rarityIndex" @change="changeRarity">
          <view class="field picker-label">{{ rarities[rarityIndex] }} ▾</view>
        </picker>
      </view>
    </view>
    <view class="section">
      <view class="section-head"><text class="section-title">皮肤列表</text><text class="small muted">{{ results.length }} 款皮肤</text></view>
      <view v-if="results.length" class="grid">
        <skin-card v-for="skin in results" :key="skin.id" :skin="skin" :selected="selected.includes(skin.id)" :favorite="favorites.includes(skin.id)" @select="choose(skin.id)" @favorite="favorite(skin.id)" />
      </view>
      <view v-else class="panel empty">没有符合条件的皮肤。</view>
    </view>
    <view class="selection" :class="{ above: !draftId }">
      <view class="selection-inner">
        <text class="small">已选 {{ selected.length }} / {{ available }}</text>
        <button class="text-link" :disabled="!selected.length" @tap="selected = []">清空</button>
        <button class="action primary" :disabled="!selected.length" @tap="confirm">{{ draftId ? '添加到收号图' : '添加并编辑' }}</button>
      </view>
    </view>
    <bottom-nav v-if="!draftId" active="catalog" />
  </view>
</template>

<script>
import BottomNav from '../../components/BottomNav.vue'
import SkinCard from '../../components/SkinCard.vue'
import { skins, findSkins, limit } from '../../lib/model'
import { readLibrary, currentDraft, appendToDraft, toggleFavorite, storageError } from '../../lib/storage'

export default {
  components: { BottomNav, SkinCard },
  data() {
    return {
      draftId: '', side: '求生者', sides: ['求生者', '监管者'], query: '',
      roleIndex: 0, rarityIndex: 0, rarities: ['全部品质', '稀世', '奇珍', '独特'],
      selected: [], favorites: [], existing: []
    }
  },
  computed: {
    roles() { return ['全部角色', ...new Set(skins.filter(skin => skin.side === this.side).map(skin => skin.role))] },
    available() { return Math.max(0, limit - this.existing.length) },
    results() {
      return findSkins({
        side: this.side, query: this.query,
        role: this.roleIndex ? this.roles[this.roleIndex] : '',
        rarity: this.rarityIndex ? this.rarities[this.rarityIndex] : ''
      })
    }
  },
  onLoad(query) { this.draftId = query.draft || '' },
  onShow() {
    const library = readLibrary()
    const draft = this.draftId ? library.drafts.find(item => item.id === this.draftId) : currentDraft(library)
    this.existing = draft ? draft.items.map(item => item.skinId) : []
    this.favorites = library.favorites
  },
  methods: {
    back() { uni.navigateBack() },
    changeSide(side) { this.side = side; this.roleIndex = 0 },
    changeRole(event) { this.roleIndex = Number(event.detail.value) },
    changeRarity(event) { this.rarityIndex = Number(event.detail.value) },
    choose(id) {
      if (this.selected.includes(id)) {
        this.selected = this.selected.filter(value => value !== id)
      } else if (this.existing.includes(id)) {
        uni.showToast({ title: '当前草稿已包含这款皮肤', icon: 'none' })
      } else if (this.selected.length < this.available) {
        this.selected = [...this.selected, id]
      } else {
        uni.showToast({ title: '每张收号图最多 ' + limit + ' 款皮肤', icon: 'none' })
      }
    },
    favorite(id) {
      try { this.favorites = toggleFavorite(id) } catch (error) { storageError() }
    },
    confirm() {
      if (!this.selected.length) return
      try {
        const { draft, skipped } = appendToDraft(this.draftId, this.selected)
        this.selected = []
        if (this.draftId) uni.navigateBack()
        else uni.navigateTo({ url: '/pages/editor/index?id=' + draft.id })
        if (skipped) uni.showToast({ title: '草稿已达上限，部分皮肤未添加', icon: 'none' })
      } catch (error) {
        if (error.message === '草稿已删除') uni.showToast({ title: error.message, icon: 'none' })
        else storageError()
      }
    }
  }
}
</script>

<style scoped>
.catalog-shell { padding-bottom: calc(243rpx + env(safe-area-inset-bottom)); }
.page-title { margin: 9rpx 0 12rpx; }
.segmented { display: flex; gap: 12rpx; margin: 14rpx 0; }
.segment { flex: 1; background: #241d23; border: 1px solid #49373a; border-radius: 7rpx; padding: 13rpx; }
.segment.active { background: #49352f; border-color: #b38353; color: #f7d29b; }
.picker { flex: 1; }
.picker-label { display: flex; align-items: center; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14rpx; }
.selection { position: fixed; z-index: 19; bottom: env(safe-area-inset-bottom); left: 0; right: 0; background: #272026; border-top: 1px solid #4e3b40; }
.selection.above { bottom: calc(106rpx + env(safe-area-inset-bottom)); }
.selection-inner { max-width: 760px; margin: 0 auto; padding: 13rpx 30rpx; display: flex; gap: 15rpx; align-items: center; justify-content: space-between; }
</style>
