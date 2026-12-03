<template>
  <view class="shell tab-shell">
    <text class="kicker">庄园收号图鉴</text>
    <text class="title page-title">藏宝阁筛选助手</text>
    <text class="small muted">整理筛选条件，进入官方藏宝阁后手动查找。</text>
    <view v-if="draft" class="section panel summary">
      <view class="section-head">
        <text class="section-title">{{ template.name }}</text>
        <button class="text-link" @tap="edit">编辑草稿 ›</button>
      </view>
      <picker :range="draftChoices" :value="draftIndex" @change="changeDraft">
        <view class="field draft-select">切换草稿 ▾</view>
      </picker>
      <text class="label">预算上限</text>
      <text class="budget">{{ budget ? '¥ ' + budget : '未设置' }}</text>
      <view v-for="group in groups" :key="group.name" class="group">
        <text class="label">{{ group.name }} · {{ group.skins.length }}</text>
        <view v-if="group.skins.length" class="chips">
          <text v-for="skin in group.skins" :key="skin.id" class="chip">{{ skin.role }} · {{ skin.name }}</text>
        </view>
        <text v-else class="small muted">无</text>
      </view>
      <view v-if="draft.note.trim()" class="group"><text class="label">备注</text><text class="note-text">{{ draft.note }}</text></view>
      <text class="notice small muted">当前清单使用演示名称，查找时请核对官方商品。</text>
      <button class="action primary full" @tap="copyConditions">复制筛选条件</button>
    </view>
    <view v-else class="section panel summary">
      <view class="empty">创建一份收号草稿后，可以整理筛选条件。</view>
      <button class="action full" @tap="browse">前往图鉴选肤</button>
    </view>
    <view class="section">
      <button class="action full" @tap="official">前往官方藏宝阁 ↗</button>
    </view>
    <bottom-nav active="filter" />
  </view>
</template>

<script>
import BottomNav from '../../components/BottomNav.vue'
import { filterText, officialUrl, skinGroups, templateFor, normalizeBudget } from '../../lib/model'
import { currentDraft, formatDate, readLibrary, snapshot } from '../../lib/storage'

export default {
  components: { BottomNav },
  data() { return { drafts: [], selectedId: '' } },
  computed: {
    draft() { return this.drafts.find(item => item.id === this.selectedId) },
    draftIndex() { return this.drafts.indexOf(this.draft) },
    draftChoices() { return this.drafts.map(item => templateFor(item.templateId).name + ' · ' + formatDate(item.updatedAt)) },
    template() { return templateFor(this.draft.templateId) },
    budget() { return normalizeBudget(this.draft.budget) },
    groups() {
      const { required, optional } = skinGroups(this.draft.items)
      return [{ name: '必带皮肤', skins: required }, { name: '选带皮肤', skins: optional }]
    }
  },
  onLoad(query) { this.selectedId = query.id || '' },
  onShow() {
    const library = readLibrary()
    this.drafts = library.drafts
    if (!this.draft) {
      const active = currentDraft(library)
      this.selectedId = active ? active.id : ''
    }
  },
  methods: {
    changeDraft(event) { this.selectedId = this.drafts[Number(event.detail.value)].id },
    edit() { uni.navigateTo({ url: '/pages/editor/index?id=' + this.draft.id }) },
    browse() { uni.reLaunch({ url: '/pages/catalog/index' }) },
    copyConditions() { this.copy(filterText(snapshot(this.draft))) },
    copy(text, successMessage = '已复制') {
      uni.setClipboardData({
        data: text,
        success: () => uni.showToast({ title: successMessage, icon: 'none' }),
        fail: () => uni.showModal({ title: '请手动复制', content: text, showCancel: false })
      })
    },
    official() {
      // #ifdef H5
      window.open(officialUrl, '_blank', 'noopener,noreferrer')
      // #endif
      // #ifdef MP-WEIXIN
      // 微信限制第三方网页跳转，未配置业务域名时提供可在浏览器打开的官方链接。
      uni.showModal({
        title: '官方藏宝阁',
        content: '复制官方地址后，在浏览器中打开。\n' + officialUrl,
        confirmText: '复制地址',
        success: response => { if (response.confirm) this.copy(officialUrl, '已复制官方地址') }
      })
      // #endif
    }
  }
}
</script>

<style scoped>
.page-title { margin: 9rpx 0 12rpx; }
.summary { padding: 22rpx; }
.draft-select { display: flex; align-items: center; }
.label { display: block; color: #dec6a6; font-size: 24rpx; margin-bottom: 10rpx; }
.budget { display: block; color: #efc281; font-size: 40rpx; font-family: Georgia, serif; }
.draft-select { margin-bottom: 20rpx; }
.group { padding-top: 20rpx; margin-top: 17rpx; border-top: 1px solid #47373b; }
.chips { display: flex; flex-wrap: wrap; gap: 9rpx; }
.chip { background: #3a2b31; border-radius: 6rpx; padding: 7rpx 12rpx; font-size: 24rpx; }
.note-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.notice { display: block; margin: 22rpx 0 16rpx; }
.full { width: 100%; }
</style>
