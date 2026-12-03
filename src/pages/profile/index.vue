<template>
  <view class="shell tab-shell">
    <text class="kicker">庄园收号图鉴</text>
    <text class="title page-title">我的收藏与作品</text>
    <text class="small muted">数据保存在当前设备。</text>
    <view class="segments">
      <button v-for="tab in tabs" :key="tab.id" class="segment" :class="{ active: tab.id === active }" @tap="active = tab.id">{{ tab.label }}</button>
    </view>
    <view v-if="active === 'favorites'" class="section">
      <view v-if="favoriteSkins.length" class="grid">
        <skin-card v-for="skin in favoriteSkins" :key="skin.id" :skin="skin" :selectable="false" :favorite="true" @favorite="favorite(skin.id)" />
      </view>
      <view v-else class="panel empty">图鉴里的收藏会显示在这里。</view>
    </view>
    <view v-else class="section">
      <text v-if="active === 'history' && records.length" class="small muted tip">打开历史作品可创建一份可编辑的副本。</text>
      <draft-row v-for="record in records" :key="record.id" :record="record" removable @open="open(record)" @remove="remove(record.id)" />
      <view v-if="!records.length" class="panel empty">{{ active === 'drafts' ? '还没有本地草稿。' : '导出收号图后会保存制作记录。' }}</view>
    </view>
    <bottom-nav active="profile" />
  </view>
</template>

<script>
import BottomNav from '../../components/BottomNav.vue'
import SkinCard from '../../components/SkinCard.vue'
import DraftRow from '../../components/DraftRow.vue'
import { skinById } from '../../lib/model'
import { readLibrary, updateLibrary, toggleFavorite, saveDraft, makeDraft, storageError } from '../../lib/storage'

export default {
  components: { BottomNav, SkinCard, DraftRow },
  data() {
    return {
      active: 'drafts', library: { favorites: [], drafts: [], history: [] },
      tabs: [{ id: 'drafts', label: '草稿' }, { id: 'favorites', label: '收藏' }, { id: 'history', label: '制作记录' }]
    }
  },
  computed: {
    favoriteSkins() { return this.library.favorites.map(id => skinById[id]).filter(Boolean) },
    records() { return this.library[this.active] }
  },
  onShow() { this.library = readLibrary() },
  methods: {
    favorite(id) {
      try { this.library.favorites = toggleFavorite(id) } catch (error) { storageError() }
    },
    open(record) {
      try {
        const draft = this.active === 'history' ? saveDraft(makeDraft(record.templateId, record)) : record
        uni.navigateTo({ url: '/pages/editor/index?id=' + draft.id })
      } catch (error) { storageError() }
    },
    remove(id) {
      const list = this.active
      uni.showModal({
        title: list === 'history' ? '删除制作记录？' : '删除本地草稿？',
        content: '删除后无法恢复。',
        confirmColor: '#aa6159',
        success: response => {
          if (!response.confirm) return
          try {
            this.library = updateLibrary(library => {
              library[list] = library[list].filter(item => item.id !== id)
              if (list === 'drafts' && library.activeId === id) library.activeId = library.drafts.length ? library.drafts[0].id : ''
            })
          } catch (error) { storageError() }
        }
      })
    }
  }
}
</script>

<style scoped>
.page-title { margin: 9rpx 0 12rpx; }
.segments { display: flex; gap: 10rpx; margin-top: 26rpx; }
.segment { flex: 1; background: #241d23; border: 1px solid #49373a; border-radius: 7rpx; padding: 13rpx 5rpx; }
.segment.active { background: #49352f; border-color: #b38353; color: #f7d29b; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14rpx; }
.tip { display: block; margin-bottom: 12rpx; }
</style>
