<script>
export default {}
</script>

<style>
page { background: #171417; color: #f2e7d8; font-family: system-ui, sans-serif; font-size: 28rpx; }
view, text, image, button, input, textarea, picker, canvas { box-sizing: border-box; }
button { margin: 0; border: 0; border-radius: 0; color: inherit; background: transparent; padding: 0; font-size: inherit; line-height: inherit; text-align: center; }
button::after { border: 0; }
button[disabled] { opacity: .43; color: inherit; background: transparent; }
.shell { width: 100%; max-width: 760px; margin: 0 auto; padding: 32rpx 30rpx calc(164rpx + env(safe-area-inset-bottom)); }
.tab-shell { padding-top: calc(26rpx + var(--status-bar-height, 0px)); }
.section { margin-top: 40rpx; }
.section-head { display: flex; justify-content: space-between; align-items: center; gap: 16rpx; margin-bottom: 20rpx; }
.title { display: block; font-family: Georgia, "Noto Serif SC", "Songti SC", SimSun, serif; font-size: 49rpx; font-weight: 700; line-height: 1.22; }
.section-title { font-family: Georgia, "Noto Serif SC", "Songti SC", SimSun, serif; font-size: 34rpx; font-weight: 700; }
.kicker { display: block; color: #ddba7a; font-size: 20rpx; letter-spacing: 5rpx; }
.muted { color: #bfb0a4; }
.small { font-size: 23rpx; line-height: 1.5; }
.gold { color: #e5bf7d; }
.panel { background: #231e22; border: 1px solid #3d3035; border-radius: 12rpx; }
.empty { padding: 30rpx; color: #c1afa3; text-align: center; }
.actions { display: flex; flex-wrap: wrap; gap: 14rpx; align-items: stretch; }
.action { min-height: 72rpx; display: flex; align-items: center; justify-content: center; padding: 12rpx 21rpx; border-radius: 7rpx; border: 1px solid #6b5340; font-weight: 650; color: #ead4ae; background: #30242a; }
.action.primary { color: #241a18; border-color: #e6bc7e; background: #d7ab72; }
.action.flex { flex: 1; }
.field { background: #251e24; border: 1px solid #4f3d41; padding: 15rpx 20rpx; border-radius: 8rpx; min-height: 70rpx; color: #f5e9d8; width: 100%; }
.text-link { min-height: 58rpx; display: flex; align-items: center; color: #e5bf7d; }
@media screen and (min-width: 768px) {
  .shell { padding-left: 32px; padding-right: 32px; }
}
</style>
