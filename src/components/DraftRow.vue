<template>
  <view class="draft-row panel">
    <button class="draft-open" @tap="$emit('open')">
      <image class="thumbnail" :src="template.cover" mode="aspectFill" />
      <view class="details">
        <text class="draft-name">{{ template.name }}</text>
        <text class="small muted">{{ record.items.length }} 款皮肤 · {{ time }}</text>
      </view>
      <text class="gold">›</text>
    </button>
    <button v-if="removable" class="remove" @tap="$emit('remove')">删除</button>
  </view>
</template>

<script>
import { templateFor } from '../lib/model'
import { formatDate } from '../lib/storage'

export default {
  props: { record: { type: Object, required: true }, removable: Boolean },
  computed: {
    template() { return templateFor(this.record.templateId) },
    time() { return formatDate(this.record.updatedAt) }
  }
}
</script>

<style scoped>
.draft-row { display: flex; align-items: center; margin-bottom: 12rpx; }
.draft-open { display: flex; align-items: center; text-align: left; gap: 14rpx; flex: 1; min-width: 0; padding: 12rpx 16rpx; }
.thumbnail { width: 104rpx; height: 66rpx; border-radius: 5rpx; flex-shrink: 0; }
.details { flex: 1; min-width: 0; }
.draft-name { display: block; }
.remove { padding: 17rpx 18rpx; color: #edacaa; font-size: 24rpx; }
</style>
