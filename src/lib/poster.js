import { skinById, templateFor } from './model'

export const posterWidth = 600
const gap = 14
const columns = 3
const tileHeight = 154
const margin = 35
const tileWidth = (posterWidth - margin * 2 - gap * (columns - 1)) / columns

// 备注按实际排版宽度拆行，显式保留用户输入的换行。
export function wrapText(value, width) {
  return String(value).split('\n').flatMap(paragraph => {
    const lines = []
    let line = ''
    let used = 0
    Array.from(paragraph).forEach(character => {
      const size = /^[\x00-\x7f]$/.test(character) ? 11 : 21
      if (line && used + size > width) {
        lines.push(line)
        line = ''
        used = 0
      }
      line += character
      used += size
    })
    lines.push(line)
    return lines
  })
}

export function posterLayout(draft) {
  const skins = draft.items.map(item => ({ ...item, skin: skinById[item.skinId] })).filter(item => item.skin)
  const rows = Math.ceil(skins.length / columns)
  const note = draft.note.trim() ? wrapText(draft.note.trim(), posterWidth - (margin + 15) * 2) : []
  const noteTop = 218 + rows * (tileHeight + gap)
  return { skins, note, noteTop, height: noteTop + (note.length ? 62 + note.length * 28 : 0) + 60 }
}

function callUni(method, options, scope) {
  return new Promise((resolve, reject) => uni[method]({ ...options, success: resolve, fail: reject }, scope))
}

function loadWxImage(src) {
  return callUni('getImageInfo', { src }).then(image => image.path).catch(() => null)
}

function loadH5Image(src) {
  return new Promise(resolve => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function draw(context, draft, layout, images, legacy) {
  const theme = templateFor(draft.templateId)
  const { skins, note, noteTop, height } = layout
  const fill = (color, x, y, w, h) => {
    if (legacy) context.setFillStyle(color)
    else context.fillStyle = color
    context.fillRect(x, y, w, h)
  }
  const stroke = (color, x, y, w, h) => {
    if (legacy) context.setStrokeStyle(color)
    else context.strokeStyle = color
    context.strokeRect(x, y, w, h)
  }
  const text = (value, x, y, size, color, serif = false) => {
    if (legacy) {
      context.setFillStyle(color)
      context.setFontSize(size)
    } else {
      context.fillStyle = color
      context.font = size + 'px ' + (serif ? 'Georgia, "Noto Serif SC", serif' : 'system-ui, sans-serif')
    }
    context.fillText(value, x, y)
  }

  fill(theme.background, 0, 0, posterWidth, height)
  stroke(theme.accent, 12, 12, posterWidth - 24, height - 24)
  stroke(theme.accent, 18, 18, posterWidth - 36, height - 36)
  text('庄园收号图鉴 · 演示', margin, 55, 18, theme.accent)
  text('第五人格收号清单', margin, 112, 42, theme.ink, true)
  text('预算上限 ' + (draft.budget ? '¥' + draft.budget : '未设置'), margin, 155, 23, theme.ink)
  text('共 ' + skins.length + ' 款 · ' + theme.name, margin, 188, 18, theme.muted)

  skins.forEach(({ skin, required }, index) => {
    const x = margin + (index % columns) * (tileWidth + gap)
    const y = 212 + Math.floor(index / columns) * (tileHeight + gap)
    fill(theme.panel, x, y, tileWidth, tileHeight)
    const img = images[skin.image]
    if (img) context.drawImage(img, x + 5, y + 5, tileWidth - 10, 86)
    else text('占位图', x + 19, y + 58, 18, theme.muted)
    text(Array.from(skin.name).slice(0, 8).join(''), x + 9, y + 117, 18, theme.ink)
    text(skin.role + ' · ' + (required ? '必带' : '选带'), x + 9, y + 140, 15, theme.muted)
  })

  if (!skins.length) text('待添加皮肤', margin, 230, 18, theme.muted)
  if (note.length) {
    fill(theme.panel, margin, noteTop, posterWidth - margin * 2, 55 + note.length * 28)
    text('备注', margin + 15, noteTop + 29, 21, theme.accent)
    note.forEach((value, index) => text(value, margin + 15, noteTop + 57 + index * 28, 20, theme.ink))
  }
  text('演示名称与占位图 · 请在官方藏宝阁核对商品', margin, height - 35, 15, theme.muted)
}

export async function renderPoster(draft, layout, scope) {
  const paths = [...new Set(layout.skins.map(item => item.skin.image))]
  // H5 使用原生画布下载 PNG，微信侧使用 uni-app 画布及临时文件 API。
  // #ifdef H5
  const browserImages = Object.fromEntries(await Promise.all(paths.map(async path => [path, await loadH5Image(path)])))
  const canvas = document.createElement('canvas')
  canvas.width = posterWidth * 2
  canvas.height = layout.height * 2
  const browserContext = canvas.getContext('2d')
  if (!browserContext) throw new Error('浏览器无法创建画布')
  browserContext.scale(2, 2)
  draw(browserContext, draft, layout, browserImages, false)
  return canvas.toDataURL('image/png')
  // #endif

  // #ifdef MP-WEIXIN
  const wxImages = Object.fromEntries(await Promise.all(paths.map(async path => [path, await loadWxImage(path)])))
  const context = uni.createCanvasContext('collectionPoster', scope)
  draw(context, draft, layout, wxImages, true)
  await new Promise(resolve => context.draw(false, resolve))
  const result = await callUni('canvasToTempFilePath', {
    canvasId: 'collectionPoster', width: posterWidth, height: layout.height,
    destWidth: posterWidth * 2, destHeight: layout.height * 2, fileType: 'png'
  }, scope)
  return result.tempFilePath
  // #endif
}
