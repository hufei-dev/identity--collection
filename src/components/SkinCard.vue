<template>
  <view class="skin-card panel" :class="{ selected: selected }">
    <button class="skin-main" @tap="$emit('select')">
      <view class="portrait">
        <image :src="skin.image" mode="aspectFill" class="cover" />
        <text v-if="selectable" class="mark">{{ selected ? '✓' : '+' }}</text>
      </view>
      <view class="info">
        <text class="skin-name">{{ skin.name }}</text>
        <text class="small muted">{{ skin.role }} · {{ skin.rarity }}</text>
      </view>
    </button>
    <button class="favorite" :aria-label="favorite ? '取消收藏' : '收藏'" @tap="$emit('favorite')">{{ favorite ? '★ 已收藏' : '☆ 收藏' }}</button>
  </view>
</template>

<script>
export default {
  props: {
    skin: { type: Object, required: true },
    selected: Boolean,
    favorite: Boolean,
    selectable: { type: Boolean, default: true }
  }
}
</script>

<style scoped>
.skin-card { overflow: hidden; min-width: 0; }
.skin-card.selected { border-color: #d7ab72; }
.skin-main { width: 100%; text-align: left; }
.portrait { position: relative; }
.cover { display: block; width: 100%; height: 190rpx; }
.mark { position: absolute; top: 10rpx; right: 10rpx; width: 48rpx; height: 48rpx; line-height: 46rpx; border: 1px solid #a87d57; border-radius: 50%; text-align: center; color: #f9deb1; background: #251e24; }
.selected .mark { color: #20181b; background: #ebc991; }
.info { padding: 13rpx 16rpx 5rpx; }
.skin-name { display: block; font-size: 28rpx; font-weight: 680; }
.favorite { display: block; width: 100%; color: #e7bc81; text-align: left; min-height: 56rpx; padding: 8rpx 16rpx; font-size: 23rpx; }
</style>
