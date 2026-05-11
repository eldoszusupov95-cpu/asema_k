import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react'
import { createShape, DEMO_SHAPES } from '../utils/shapes'
import { saveCanvas, loadFromStorage } from '../utils/storage'
import styles from './Canvas.module.css'

const SAVE_DELAY = 1200

const Canvas = forwardRef(function Canvas(
  {
    currentTool, currentColor, bgColor, brushSize, brushOpacity, strokeWidth,
    onShapesChange, onPositionChange, onDimChange,
  },
  ref
) {
  const mainRef = useRef(null)
  const overRef = useRef(null)
  const stateRef = useRef({
    W: 800, H: 500,
    zoom: 1,
    isDrawing: false,
    startX: 0, startY: 0,
    undoStack: [],
    redoStack: [],
    shapes: [],
    saveTimer: null,
  })

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    undo,
    redo,
    saveImage,
    clearCanvas,
    newCanvas,
    resizeCanvas,
  }))

  // ── helpers ──
  const mainCtx = () => mainRef.current?.getContext('2d')
  const ovCtx   = () => overRef.current?.getContext('2d')
  const S = () => stateRef.current

  function fitToArea() {
    const area = mainRef.current?.parentElement?.parentElement
    if (!area) return
    const aw = area.clientWidth - 40
    const ah = area.clientHeight - 40
    const z = Math.min(aw / S().W, ah / S().H, 2)
    S().zoom = Math.max(0.1, z)
    applyZoom()
  }

  function applyZoom() {
    const z = S().zoom
    const w = S().W, h = S().H
    if (mainRef.current) {
      mainRef.current.style.transform = `scale(${z})`
      mainRef.current.style.transformOrigin = 'top left'
    }
    if (overRef.current) {
      overRef.current.style.transform = `scale(${z})`
      overRef.current.style.transformOrigin = 'top left'
    }
    const wrap = mainRef.current?.parentElement
    if (wrap) {
      wrap.style.width  = `${w * z}px`
      wrap.style.height = `${h * z}px`
    }
  }

  function getPos(e) {
    const rect = mainRef.current.getBoundingClientRect()
    const cl = e.touches ? e.touches[0] : e
    return [
      (cl.clientX - rect.left) / S().zoom,
      (cl.clientY - rect.top)  / S().zoom,
    ]
  }

  function saveState() {
    const ctx = mainCtx(); if (!ctx) return
    S().undoStack.push(ctx.getImageData(0, 0, S().W, S().H))
    if (S().undoStack.length > 40) S().undoStack.shift()
    S().redoStack = []
  }

  function scheduleSave() {
    clearTimeout(S().saveTimer)
    S().saveTimer = setTimeout(() => {
      if (mainRef.current) saveCanvas(mainRef.current, S().W, S().H)
    }, SAVE_DELAY)
  }

  function undo() {
    const ctx = mainCtx(); if (!ctx || !S().undoStack.length) return
    S().redoStack.push(ctx.getImageData(0, 0, S().W, S().H))
    ctx.putImageData(S().undoStack.pop(), 0, 0)
    scheduleSave()
  }

  function redo() {
    const ctx = mainCtx(); if (!ctx || !S().redoStack.length) return
    S().undoStack.push(ctx.getImageData(0, 0, S().W, S().H))
    ctx.putImageData(S().redoStack.pop(), 0, 0)
    scheduleSave()
  }

  function saveImage() {
    if (!mainRef.current) return
    const a = document.createElement('a')
    a.download = 'pixelforge.png'
    a.href = mainRef.current.toDataURL()
    a.click()
  }

  function clearCanvas(confirm_ = true) {
    if (confirm_ && !window.confirm('Холстту тазалоо?')) return
    const ctx = mainCtx(); if (!ctx) return
    saveState()
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, S().W, S().H)
    S().shapes = []
    onShapesChange([])
    scheduleSave()
  }

  function newCanvas() {
    if (!window.confirm('Жаңы холст? Учурдагы иш жоголот!')) return
    clearCanvas(false)
  }

  function resizeCanvas(nw, nh) {
    if (nw < 10 || nh < 10 || nw > 4000 || nh > 4000) {
      alert('Туура эмес өлчөм! (10–4000)'); return
    }
    const ctx = mainCtx(); if (!ctx) return
    const img = ctx.getImageData(0, 0, S().W, S().H)
    S().W = nw; S().H = nh
    mainRef.current.width  = nw; mainRef.current.height  = nh
    overRef.current.width  = nw; overRef.current.height  = nh
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, nw, nh)
    ctx.putImageData(img, 0, 0)
    onDimChange(nw, nh)
    fitToArea()
    scheduleSave()
  }

  // ── flood fill ──
  function floodFill(sx, sy, fillColor) {
    const ctx = mainCtx(); if (!ctx) return
    const imgData = ctx.getImageData(0, 0, S().W, S().H)
    const d = imgData.data
    const idx = (x, y) => (y * S().W + x) * 4
    const base = idx(Math.round(sx), Math.round(sy))
    const tgt = d.slice(base, base + 4)
    const fc = hexToRgb(fillColor)
    if (!fc) return
    if (tgt[0]===fc[0] && tgt[1]===fc[1] && tgt[2]===fc[2]) return
    const stack = [[Math.round(sx), Math.round(sy)]]
    const W = S().W, H = S().H
    while (stack.length) {
      const [x, y] = stack.pop()
      if (x < 0 || x >= W || y < 0 || y >= H) continue
      const i = idx(x, y)
      if (d[i]!==tgt[0]||d[i+1]!==tgt[1]||d[i+2]!==tgt[2]||d[i+3]!==tgt[3]) continue
      d[i]=fc[0]; d[i+1]=fc[1]; d[i+2]=fc[2]; d[i+3]=255
      stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])
    }
    ctx.putImageData(imgData, 0, 0)
    scheduleSave()
  }

  function hexToRgb(hex) {
    return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)]
  }

  // ── draw preview ──
  function drawPreview(x1, y1, x2, y2, tool) {
    const ov = ovCtx(); if (!ov) return
    ov.clearRect(0, 0, S().W, S().H)
    const s = createShape(tool, x1, y1, x2, y2, currentColor, '#000000', strokeWidth, brushSize, brushOpacity)
    if (s) s.draw(ov)
  }

  // ── pointer events ──
  const toolRef      = useRef(currentTool)
  const colorRef     = useRef(currentColor)
  const sizeRef      = useRef(brushSize)
  const opacRef      = useRef(brushOpacity)
  const strokeRef    = useRef(strokeWidth)

  useEffect(() => { toolRef.current = currentTool }, [currentTool])
  useEffect(() => { colorRef.current = currentColor }, [currentColor])
  useEffect(() => { sizeRef.current = brushSize }, [brushSize])
  useEffect(() => { opacRef.current = brushOpacity }, [brushOpacity])
  useEffect(() => { strokeRef.current = strokeWidth }, [strokeWidth])

  const onDown = useCallback((e) => {
    e.preventDefault()
    const [x, y] = getPos(e)
    S().isDrawing = true
    S().startX = x; S().startY = y
    const tool = toolRef.current
    const ctx = mainCtx(); if (!ctx) return

    if (['pencil','brush','eraser'].includes(tool)) {
      saveState()
      ctx.beginPath()
      ctx.moveTo(x, y)
    }
    if (tool === 'fill') { saveState(); floodFill(x, y, colorRef.current) }
    if (tool === 'text') {
      const t = prompt('Текст жазыңыз:')
      if (!t) { S().isDrawing = false; return }
      saveState()
      ctx.font = `${sizeRef.current * 4 + 12}px Syne,sans-serif`
      ctx.fillStyle = colorRef.current
      ctx.globalAlpha = opacRef.current
      ctx.fillText(t, x, y)
      ctx.globalAlpha = 1
      S().isDrawing = false
      scheduleSave()
    }
  }, [])

  const onMove = useCallback((e) => {
    e.preventDefault()
    const [x, y] = getPos(e)
    onPositionChange(Math.round(x), Math.round(y))
    if (!S().isDrawing) return
    const tool = toolRef.current
    const ctx = mainCtx(); if (!ctx) return

    if (tool === 'pencil' || tool === 'brush') {
      ctx.lineTo(x, y)
      ctx.strokeStyle = colorRef.current
      ctx.lineWidth = tool === 'brush' ? sizeRef.current * 2 : sizeRef.current
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.globalAlpha = opacRef.current
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(x, y, sizeRef.current, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
    }
    if (['line','rect','circle','triangle'].includes(tool)) {
      drawPreview(S().startX, S().startY, x, y, tool)
    }
  }, [onPositionChange])

  const onUp = useCallback((e) => {
    if (!S().isDrawing) return
    S().isDrawing = false
    let x, y
    try { [x, y] = getPos(e.changedTouches ? { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY } : e) }
    catch { return }
    const ov = ovCtx(); if (ov) ov.clearRect(0, 0, S().W, S().H)
    const tool = toolRef.current
    if (['line','rect','circle','triangle'].includes(tool)) {
      saveState()
      const s = createShape(tool, S().startX, S().startY, x, y, colorRef.current, '#000000', strokeRef.current, sizeRef.current, opacRef.current)
      if (s) {
        s.draw(mainCtx())
        S().shapes.push(s)
        onShapesChange([...S().shapes])
      }
    }
    scheduleSave()
  }, [onShapesChange])

  // ── init ──
  useEffect(() => {
    const main = mainRef.current
    const over = overRef.current
    if (!main || !over) return

    main.width  = S().W; main.height  = S().H
    over.width  = S().W; over.height  = S().H

    const ctx = main.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, S().W, S().H)

    onDimChange(S().W, S().H)

    // load saved
    const { wh, data } = loadFromStorage ? loadFromStorage() : {}
    if (data) {
      const { w, h } = wh || { w: S().W, h: S().H }
      S().W = w; S().H = h
      main.width = w; main.height = h
      over.width = w; over.height = h
      onDimChange(w, h)
      const img = new Image()
      img.onload = () => {
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0)
        fitToArea()
      }
      img.src = data
    } else {
      // demo
      const demos = DEMO_SHAPES()
      demos.forEach(s => { S().shapes.push(s); s.draw(ctx) })
      onShapesChange([...S().shapes])
      fitToArea()
    }

    // events
    over.addEventListener('mousedown', onDown, { passive: false })
    over.addEventListener('mousemove', onMove, { passive: false })
    over.addEventListener('mouseup',   onUp,   { passive: false })
    over.addEventListener('touchstart', onDown, { passive: false })
    over.addEventListener('touchmove',  onMove, { passive: false })
    over.addEventListener('touchend',   onUp,   { passive: false })

    window.addEventListener('resize', fitToArea)

    return () => {
      over.removeEventListener('mousedown', onDown)
      over.removeEventListener('mousemove', onMove)
      over.removeEventListener('mouseup',   onUp)
      over.removeEventListener('touchstart', onDown)
      over.removeEventListener('touchmove',  onMove)
      over.removeEventListener('touchend',   onUp)
      window.removeEventListener('resize', fitToArea)
    }
  }, [])

  return (
    <div className={styles.area} id="canvasArea">
      <div className={styles.wrap}>
        <canvas ref={mainRef} className={styles.main} />
        <canvas ref={overRef} className={styles.overlay} />
      </div>
    </div>
  )
})

export default Canvas
