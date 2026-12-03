<template>
  <view v-if="draft" class="shell editor-shell">
    <text class="kicker">庄园收号图鉴</text>
    <text class="title page-title">收号图编辑</text>
    <text class="small muted">编辑内容会存为本地草稿。</text>

    <view class="section panel settings">
      <text class="section-title">版式与预算</text>
      <picker :range="templates" range-key="name" :value="templateIndex" @change="changeTemplate">
        <view class="field template-picker">模板 · {{ template.name }} ▾</view>
      </picker>
      <text class="label">预算上限（元）</text>
      <input :value="draft.budget" @input="changeBudget" @blur="checkBudget" class="field" placeholder="如 1500 或 1500.50" type="digit" maxlength="11" />
      <text v-if="budgetError" class="small error">请输入大于 0 的金额，最多两位小数。</text>
      <text class="label">备注</text>
      <textarea :value="draft.note" @input="changeNote" class="field note" placeholder="填写偏好、交易条件或其他说明" maxlength="160" />
      <text class="small muted count">{{ draft.note.length }} / 160</text>
    </view>

    <view class="section">
      <view class="section-head">
        <view><text class="section-title">已选皮肤</text><text class="small muted tally">{{ entries.length }} / {{ limit }}</text></view>
        <button class="action" @tap="add">＋ 添加皮肤</button>
      </view>
      <view v-if="!entries.length" class="panel empty">从图鉴多选皮肤，再设置必带和选带。</view>
      <view v-for="(entry, index) in entries" :key="entry.skinId" class="panel entry">
        <view class="entry-top">
          <image v-if="entry.skin" :src="entry.skin.image" mode="aspectFill" class="thumb" />
          <view class="entry-info">
            <text>{{ entry.skin ? entry.skin.name : '已下架的演示皮肤' }}</text>
            <text v-if="entry.skin" class="small muted role">{{ entry.skin.role }} · {{ entry.skin.rarity }}</text>
          </view>
          <button class="action flag" :class="{ primary: entry.required }" @tap="toggle(index)">{{ entry.required ? '必带' : '选带' }}</button>
        </view>
        <view class="entry-controls">
          <button class="text-link" :disabled="index === 0" @tap="reorder(index, -1)">↑ 上移</button>
          <button class="text-link" :disabled="index === entries.length - 1" @tap="reorder(index, 1)">↓ 下移</button>
          <button class="text-link remove" @tap="remove(index)">移除</button>
        </view>
      </view>
    </view>

    <view class="section panel output">
      <view class="section-head"><text class="section-title">收号图预览</text><text class="small muted">PNG · 1200 px 宽</text></view>
      <image v-if="poster" class="poster-image" :src="poster" mode="widthFix" @tap="enlarge" />
      <view v-else class="empty">{{ busy ? '正在绘制收号图…' : '生成后可预览大图并导出。' }}</view>
      <view class="actions">
        <button class="action flex" :disabled="busy || saving" @tap="preview">{{ poster ? '重新生成' : '生成预览' }}</button>
        <button class="action primary flex" :disabled="busy || saving" @tap="exportImage">导出并保存</button>
      </view>
      <!-- #ifdef MP-WEIXIN -->
      <canvas canvas-id="collectionPoster" class="drawing" :style="{ width: width + 'px', height: canvasHeight + 'px' }"></canvas>
      <!-- #endif -->
    </view>
    <button class="action open-filter" @tap="openFilter">查看藏宝阁筛选条件 ›</button>
  </view>
</template>

<script>
import { templates, templateFor, skinById, normalizeBudget, moveItem, limit } from '../../lib/model'
import { readLibrary, saveDraft, makeDraft, snapshot, recordExport, storageError } from '../../lib/storage'
import { posterWidth, posterLayout, renderPoster } from '../../lib/poster'

export default {
  data() {
    return {
      draft: null, templates, limit, width: posterWidth, canvasHeight: 300,
      budgetError: false, busy: false, saving: false, poster: '', posterKey: ''
    }
  },
  computed: {
    template() { return templateFor(this.draft.templateId) },
    templateIndex() { return templates.indexOf(this.template) },
    entries() { return this.draft.items.map(item => ({ ...item, skin: skinById[item.skinId] })) }
  },
  onLoad(query) {
    try {
      const library = readLibrary()
      const existing = library.drafts.find(item => item.id === query.id)
      if (query.id && !existing) {
        uni.showModal({ title: '草稿已删除', showCancel: false, success: () => uni.reLaunch({ url: '/pages/home/index' }) })
        return
      }
      this.draft = existing || saveDraft(makeDraft(query.template))
    } catch (error) {
      storageError()
    }
  },
  onShow() {
    if (!this.draft) return
    const saved = readLibrary().drafts.find(item => item.id === this.draft.id)
    if (saved && JSON.stringify(saved.items) !== JSON.stringify(this.draft.items)) {
      this.draft = saved
      this.clearPoster()
    }
  },
  methods: {
    clearPoster() { this.poster = ''; this.posterKey = '' },
    update(fields) {
      this.draft = { ...this.draft, ...fields }
      this.clearPoster()
      try { this.draft = saveDraft(this.draft) } catch (error) { storageError() }
    },
    changeTemplate(event) { this.update({ templateId: templates[Number(event.detail.value)].id }) },
    changeBudget(event) {
      const budget = event.detail.value
      this.budgetError = false
      this.update({ budget })
    },
    checkBudget() {
      this.budgetError = Boolean(this.draft.budget.trim() && !normalizeBudget(this.draft.budget))
      return !this.budgetError
    },
    changeNote(event) { this.update({ note: event.detail.value.slice(0, 160) }) },
    toggle(index) {
      this.update({ items: this.draft.items.map((item, position) => position === index ? { ...item, required: !item.required } : item) })
    },
    reorder(index, offset) { this.update({ items: moveItem(this.draft.items, index, offset) }) },
    remove(index) { this.update({ items: this.draft.items.filter((item, position) => position !== index) }) },
    add() {
      try {
        this.draft = saveDraft(this.draft)
        uni.navigateTo({ url: '/pages/catalog/index?draft=' + this.draft.id })
      } catch (error) { storageError() }
    },
    openFilter() {
      if (!this.checkBudget()) return
      try {
        this.draft = saveDraft(this.draft)
        uni.reLaunch({ url: '/pages/filter/index?id=' + this.draft.id })
      } catch (error) { storageError() }
    },
    async generate(force) {
      if (this.busy || !this.checkBudget()) return null
      const version = snapshot(this.draft)
      const key = JSON.stringify(version)
      if (!force && this.poster && this.posterKey === key) return { image: this.poster, version }
      const layout = posterLayout(version)
      // 给微信端常见的 4096 像素画布上限留出空间。
      if (layout.height * 2 > 4096) {
        uni.showToast({ title: '海报过长，请减少备注换行', icon: 'none' })
        return null
      }
      this.busy = true
      try {
        this.canvasHeight = layout.height
        await this.$nextTick()
        const image = await renderPoster(version, layout, this)
        // 绘制途中仍可编辑，只展示与当前草稿匹配的结果。
        if (key !== JSON.stringify(snapshot(this.draft))) return null
        this.poster = image
        this.posterKey = key
        return { image, version }
      } catch (error) {
        uni.showToast({ title: '生成失败，请重试', icon: 'none' })
        return null
      } finally { this.busy = false }
    },
    preview() { return this.generate(true) },
    enlarge() { uni.previewImage({ urls: [this.poster] }) },
    async exportImage() {
      if (this.saving) return
      this.saving = true
      try {
        const result = await this.generate(false)
        if (!result) return
        // #ifdef H5
        const link = document.createElement('a')
        link.href = result.image
        link.download = '庄园收号图-' + Date.now() + '.png'
        document.body.appendChild(link)
        link.click()
        link.remove()
        uni.showToast({ title: '已发起下载', icon: 'none' })
        // #endif
        // #ifdef MP-WEIXIN
        try {
          await new Promise((resolve, reject) => uni.saveImageToPhotosAlbum({ filePath: result.image, success: resolve, fail: reject }))
          uni.showToast({ title: '已保存到相册', icon: 'success' })
        } catch (error) {
          uni.showModal({
            title: '无法保存到相册',
            content: '可在微信设置中开启相册权限后重试，也可以打开预览尝试长按保存。',
            confirmText: '打开预览',
            success: response => { if (response.confirm) this.enlarge() }
          })
          return
        }
        // #endif
        try { recordExport(result.version) } catch (error) { storageError() }
      } finally { this.saving = false }
    }
  }
}
</script>

<style scoped>
.editor-shell { padding-bottom: 65rpx; }
.page-title { margin: 8rpx 0 12rpx; }
.settings, .output { padding: 22rpx; }
.template-picker { display: flex; align-items: center; margin-top: 16rpx; }
.label { display: block; margin: 20rpx 0 8rpx; }
.note { height: 145rpx; }
.count { display: block; text-align: right; margin-top: 6rpx; }
.error, .remove { color: #eeada7; }
.tally { margin-left: 12rpx; }
.entry { padding: 12rpx 16rpx 1rpx; margin-bottom: 12rpx; }
.entry-top { display: flex; align-items: center; gap: 14rpx; }
.thumb { width: 90rpx; height: 75rpx; border-radius: 6rpx; }
.entry-info { flex: 1; }
.role { display: block; }
.flag { min-height: 59rpx; font-size: 24rpx; }
.entry-controls { display: flex; justify-content: flex-end; gap: 22rpx; }
.poster-image { display: block; width: 100%; margin-bottom: 18rpx; border-radius: 5rpx; }
.drawing { position: fixed; top: 0; left: -10000px; pointer-events: none; }
.open-filter { width: 100%; margin-top: 24rpx; }
</style>
