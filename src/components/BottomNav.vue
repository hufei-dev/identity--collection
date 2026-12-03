<template>
  <view class="navigation">
    <view class="navigation-inner">
      <button v-for="tab in tabs" :key="tab.id" class="nav-item" :class="{ active: tab.id === active }" @tap="go(tab.id)">
        <text class="symbol" aria-hidden="true">{{ tab.icon }}</text>
        <text>{{ tab.label }}</text>
      </button>
    </view>
  </view>
</template>

<script>
export default {
  props: { active: { type: String, required: true } },
  data() {
    return { tabs: [
      { id: 'home', label: '首页', icon: '⌂' },
      { id: 'catalog', label: '图鉴', icon: '▤' },
      { id: 'filter', label: '筛选', icon: '◇' },
      { id: 'profile', label: '我的', icon: '♙' }
    ] }
  },
  methods: {
    go(id) {
      if (id !== this.active) uni.reLaunch({ url: '/pages/' + id + '/index' })
    }
  }
}
</script>

<style scoped>
.navigation { position: fixed; z-index: 20; bottom: 0; left: 0; right: 0; background: #201a20; border-top: 1px solid #49373a; padding-bottom: env(safe-area-inset-bottom); }
.navigation-inner { display: flex; max-width: 760px; margin: auto; }
.nav-item { flex: 1; min-height: 106rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4rpx; font-size: 23rpx; color: #c2b2a7; }
.nav-item.active { color: #e9c48b; background: #35282d; box-shadow: inset 0 2px #c89b64; }
.symbol { font-size: 39rpx; line-height: 1; }
</style>
