// ═══════════════════════════════════
//  SHAPE CLASS HIERARCHY
// ═══════════════════════════════════

let _shapeId = 1

export class Shape {
  constructor(color = '#000000', strokeColor = '#000000', strokeWidth = 2, opacity = 1) {
    this.id = _shapeId++
    this.color = color
    this.strokeColor = strokeColor
    this.strokeWidth = strokeWidth
    this.opacity = opacity
    this.visible = true
  }
  draw(_ctx) {}
  contains(_x, _y) { return false }
  get typeName() { return 'Shape' }
  get info() { return '' }
}

export class Circle extends Shape {
  constructor(cx, cy, r, color, strokeColor, strokeWidth, opacity) {
    super(color, strokeColor, strokeWidth, opacity)
    this.cx = cx; this.cy = cy; this.r = r
  }
  draw(ctx) {
    ctx.save()
    ctx.globalAlpha = this.opacity
    ctx.beginPath()
    ctx.arc(this.cx, this.cy, Math.abs(this.r), 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.fill()
    if (this.strokeWidth > 0) {
      ctx.strokeStyle = this.strokeColor
      ctx.lineWidth = this.strokeWidth
      ctx.stroke()
    }
    ctx.restore()
  }
  contains(x, y) {
    return Math.hypot(x - this.cx, y - this.cy) <= Math.abs(this.r)
  }
  get typeName() { return 'Circle' }
  get info() { return `cx=${Math.round(this.cx)}, cy=${Math.round(this.cy)}, r=${Math.round(Math.abs(this.r))}` }
}

export class Rect extends Shape {
  constructor(x, y, w, h, color, strokeColor, strokeWidth, opacity) {
    super(color, strokeColor, strokeWidth, opacity)
    this.x = x; this.y = y; this.w = w; this.h = h
  }
  draw(ctx) {
    ctx.save()
    ctx.globalAlpha = this.opacity
    ctx.fillStyle = this.color
    ctx.fillRect(this.x, this.y, this.w, this.h)
    if (this.strokeWidth > 0) {
      ctx.strokeStyle = this.strokeColor
      ctx.lineWidth = this.strokeWidth
      ctx.strokeRect(this.x, this.y, this.w, this.h)
    }
    ctx.restore()
  }
  contains(x, y) {
    const rx = this.w >= 0 ? this.x : this.x + this.w
    const rw = Math.abs(this.w)
    const ry = this.h >= 0 ? this.y : this.y + this.h
    const rh = Math.abs(this.h)
    return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh
  }
  get typeName() { return 'Rect' }
  get info() { return `x=${Math.round(this.x)}, y=${Math.round(this.y)}, w=${Math.round(Math.abs(this.w))}, h=${Math.round(Math.abs(this.h))}` }
}

export class Line extends Shape {
  constructor(x1, y1, x2, y2, lineWidth, color, _sc, _sw, opacity) {
    super(color, 'transparent', 0, opacity)
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2
    this.lineWidth = lineWidth
  }
  draw(ctx) {
    ctx.save()
    ctx.globalAlpha = this.opacity
    ctx.beginPath()
    ctx.moveTo(this.x1, this.y1)
    ctx.lineTo(this.x2, this.y2)
    ctx.strokeStyle = this.color
    ctx.lineWidth = this.lineWidth
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.restore()
  }
  contains(x, y) {
    const len = Math.hypot(this.y2 - this.y1, this.x2 - this.x1)
    if (len === 0) return false
    const d = Math.abs((this.y2 - this.y1) * x - (this.x2 - this.x1) * y + this.x2 * this.y1 - this.y2 * this.x1) / len
    return d < 8
  }
  get typeName() { return 'Line' }
  get info() { return `x1=${Math.round(this.x1)}, y1=${Math.round(this.y1)}, x2=${Math.round(this.x2)}, y2=${Math.round(this.y2)}` }
}

export class Triangle extends Shape {
  constructor(x1, y1, x2, y2, x3, y3, color, strokeColor, strokeWidth, opacity) {
    super(color, strokeColor, strokeWidth, opacity)
    this.pts = [[x1, y1], [x2, y2], [x3, y3]]
  }
  draw(ctx) {
    ctx.save()
    ctx.globalAlpha = this.opacity
    ctx.beginPath()
    ctx.moveTo(...this.pts[0])
    ctx.lineTo(...this.pts[1])
    ctx.lineTo(...this.pts[2])
    ctx.closePath()
    ctx.fillStyle = this.color
    ctx.fill()
    if (this.strokeWidth > 0) {
      ctx.strokeStyle = this.strokeColor
      ctx.lineWidth = this.strokeWidth
      ctx.stroke()
    }
    ctx.restore()
  }
  get typeName() { return 'Triangle' }
  get info() { return '3 точка' }
}

// ── helpers ──
export function createShape(tool, x1, y1, x2, y2, color, strokeColor, strokeWidth, brushSize, opacity) {
  const sw = strokeWidth > 0 ? strokeWidth : 0
  const sc = sw > 0 ? strokeColor : 'transparent'
  switch (tool) {
    case 'line':     return new Line(x1, y1, x2, y2, brushSize, color, 'transparent', 0, opacity)
    case 'rect':     return new Rect(x1, y1, x2 - x1, y2 - y1, color, sc, sw, opacity)
    case 'circle': {
      const r = Math.hypot(x2 - x1, y2 - y1) / 2
      return new Circle((x1 + x2) / 2, (y1 + y2) / 2, r, color, sc, sw, opacity)
    }
    case 'triangle': return new Triangle(x1, y2, (x1 + x2) / 2, y1, x2, y2, color, sc, sw, opacity)
    default: return null
  }
}

export const DEMO_SHAPES = (color, sc, sw) => [
  new Rect(40, 40, 130, 85, '#7c6af7', sc || '#000', sw ?? 2, 0.9),
  new Circle(265, 105, 58, '#4df0c4', sc || '#000', sw ?? 2, 0.85),
  new Line(55, 195, 345, 145, 3, '#f76ab4', 'transparent', 0, 0.9),
  new Rect(365, 48, 105, 105, '#f4a261', sc || '#000', sw ?? 2, 0.8),
  new Triangle(535, 38, 625, 158, 445, 158, '#6bcb77', sc || '#000', sw ?? 2, 0.85),
]
