module.exports = {
  presets: [['@vue/app', { useBuiltIns: 'usage' }]],
  plugins: process.env.UNI_PLATFORM === 'h5' ? [] : ['@babel/plugin-transform-runtime']
}
