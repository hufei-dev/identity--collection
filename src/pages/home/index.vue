<template>
  <view class="shell tab-shell">
    <view class="masthead">
      <view class="seal">♜</view>
      <view><text class="brand">庄园收号图鉴</text><text class="kicker">第五人格 · 同人演示</text></view>
    </view>
    <view class="hero">
      <image class="hero-art" src="/static/covers/hero.jpg" mode="aspectFill" />
      <view class="hero-shade"></view>
      <view class="hero-copy">
        <text class="kicker">MANOR COLLECTION</text>
        <text class="title hero-title">定制一张<br />庄园收号图</text>
        <text class="hero-note">选肤、排版，导出你的收号清单。</text>
        <view class="actions hero-actions">
          <button class="action primary" @tap="create('manor')">开始制作 <text class="arrow">→</text></button>
          <button class="action secondary" @tap="browse">浏览图鉴</button>
        </view>
      </view>
    </view>
    <view class="section">
      <view class="section-head">
        <text class="section-title">收号模板</text><text class="small muted">选择版式开始制作</text>
      </view>
      <view class="templates">
        <button v-for="template in templates" :key="template.id" class="template panel" @tap="create(template.id)">
          <image :src="template.cover" class="template-image" mode="aspectFill" />
          <view class="template-copy">
            <text class="template-name">{{ template.name }}</text>
            <text class="small muted">{{ template.description }}</text>
          </view>
        </button>
      </view>
    </view>
    <view class="section">
      <view class="section-head">
        <text class="section-title">最近编辑</text>
        <button v-if="recent.length" class="text-link" @tap="profile">查看全部 ›</button>
      </view>
      <draft-row v-for="draft in recent" :key="draft.id" :record="draft" @open="open(draft.id)" />
      <view v-if="!recent.length" class="panel empty">制作的草稿会自动显示在这里。</view>
    </view>
    <bottom-nav active="home" />
  </view>
</template>

<script>
import BottomNav from '../../components/BottomNav.vue'
import DraftRow from '../../components/DraftRow.vue'
import { templates } from '../../lib/model'
import { readLibrary } from '../../lib/storage'

export default {
  components: { BottomNav, DraftRow },
  data() { return { templates, recent: [] } },
  onShow() { this.recent = readLibrary().drafts.slice(0, 3) },
  methods: {
    create(id) { uni.navigateTo({ url: '/pages/editor/index?template=' + id }) },
    open(id) { uni.navigateTo({ url: '/pages/editor/index?id=' + id }) },
    browse() { uni.reLaunch({ url: '/pages/catalog/index' }) },
    profile() { uni.reLaunch({ url: '/pages/profile/index' }) }
  }
}
</script>

<style scoped>
.masthead { display: flex; align-items: center; gap: 18rpx; margin-bottom: 24rpx; }
.seal { width: 66rpx; height: 66rpx; display: flex; align-items: center; justify-content: center; border: 1px solid #8e6d55; border-radius: 50%; color: #e3b876; font-size: 41rpx; background: #2e2228; }
.brand { display: block; font-size: 32rpx; font-family: Georgia, "Noto Serif SC", SimSun, serif; font-weight: 720; }
.masthead .kicker { letter-spacing: 2rpx; font-size: 19rpx; }
.hero { position: relative; overflow: hidden; min-height: 406rpx; border: 1px solid #816345; border-radius: 14rpx; background: #2a1e25; }
.hero-art, .hero-shade { position: absolute; width: 100%; height: 100%; inset: 0; }
.hero-shade { background: linear-gradient(90deg, #1d1419 1%, rgba(32,22,29,.92) 23%, rgba(32,22,29,.25) 76%); }
.hero-copy { position: relative; padding: 43rpx 30rpx 34rpx; }
.hero-title { margin: 15rpx 0; font-size: 58rpx; }
.hero-note { display: block; color: #e0caba; font-size: 24rpx; margin-bottom: 25rpx; }
.hero-actions .action { min-height: 64rpx; }
.arrow { margin-left: 12rpx; }
.secondary { background: #241a20; }
.templates { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16rpx; }
.template { width: 100%; overflow: hidden; text-align: left; }
.template-image { display: block; width: 100%; height: 152rpx; }
.template-copy { padding: 13rpx 17rpx 18rpx; }
.template-name { display: block; font-weight: 700; font-size: 29rpx; }
</style>
