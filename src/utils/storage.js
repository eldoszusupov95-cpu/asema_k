const KEY = 'pixelforge_canvas'
const KEY_WH = 'pixelforge_wh'

export function saveCanvas(canvas, w, h) {
  try {
    localStorage.setItem(KEY, canvas.toDataURL('image/png'))
    localStorage.setItem(KEY_WH, JSON.stringify({ w, h }))
  } catch (e) {
    console.warn('Storage save failed:', e)
  }
}

export function loadFromStorage() {
  try {
    const wh = JSON.parse(localStorage.getItem(KEY_WH) || 'null')
    const data = localStorage.getItem(KEY)
    return { wh, data }
  } catch (e) {
    return { wh: null, data: null }
  }
}

export function clearStorage() {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(KEY_WH)
  } catch (e) {}
}
