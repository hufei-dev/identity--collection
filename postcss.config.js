module.exports = {
  parser: require('postcss-comment'),
  plugins: [require('autoprefixer')(), require('@dcloudio/vue-cli-plugin-uni/packages/postcss')()]
}
