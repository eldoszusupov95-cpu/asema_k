import { useState, useRef, useEffect, useCallback } from 'react'
import Header    from './components/Header'
import Toolbar   from './components/Toolbar'
import Canvas    from './components/Canvas'
import PropsPanel from './components/PropsPanel'
import StatusBar  from './components/StatusBar'
import Toast      from './components/Toast'
import { TOOL_NAMES, KEY_MAP } from './utils/constants'
import styles from './App.module.css'

export default function App() {
  // tool state
  const [currentTool, setCurrentTool] = useState('pencil')
  const [currentColor, setCurrentColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [brushSize, setBrushSize]   = useState(5)
  const [brushOpacity, setBrushOpacity] = useState(1)
  const [strokeWidth, setStrokeWidth]   = useState(2)

  // UI state
  const [shapes, setShapes] = useState([])
  const [layers, setLayers] = useState(['Катмар 1'])
  const [posX, setPosX] = useState(0)
  const [posY, setPosY] = useState(0)
  const [canvasW, setCanvasW] = useState(800)
  const [canvasH, setCanvasH] = useState(500)
  const [zoom, setZoom] = useState(1)
  const [toast, setToast] = useState('')

  const canvasRef = useRef(null)
  const toastTimer = useRef(null)

  function showToast(msg) {
    setToast(msg + ' ' + Date.now()) // force re-trigger
  }

  function handleTool(tool) {
    setCurrentTool(tool)
  }

  function swapColors() {
    const tmp = currentColor
    setCurrentColor(bgColor)
    setBgColor(tmp)
  }

  function handleAddLayer() {
    const name = `Катмар ${layers.length + 1}`
    setLayers(prev => [...prev, name])
    showToast(`${name} кошулду`)
  }

  function handleSave() {
    canvasRef.current?.saveImage()
    showToast('Сүрөт сакталды! 🎉')
  }

  function handleClear() {
    canvasRef.current?.clearCanvas()
    showToast('Тазаланды')
  }

  function handleNew() {
    canvasRef.current?.newCanvas()
    showToast('Жаңы холст')
  }

  function handleResize(w, h) {
    canvasRef.current?.resizeCanvas(w, h)
    showToast(`Холст: ${w}×${h}`)
  }

  function handleUndo() { canvasRef.current?.undo(); showToast('Артка ↩') }
  function handleRedo() { canvasRef.current?.redo(); showToast('Алдыга ↪') }

  // keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT') return
      const k = e.key.toLowerCase()
      if (KEY_MAP[k]) { setCurrentTool(KEY_MAP[k]); return }
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); handleUndo() }
      if ((e.ctrlKey || e.metaKey) && (k === 'y' || (e.shiftKey && k === 'z'))) { e.preventDefault(); handleRedo() }
      if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); handleSave() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={styles.app}>
      <Header onNew={handleNew} onClear={handleClear} onSave={handleSave} />

      <div className={styles.main}>
        <Toolbar
          currentTool={currentTool}
          onTool={handleTool}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />

        <Canvas
          ref={canvasRef}
          currentTool={currentTool}
          currentColor={currentColor}
          bgColor={bgColor}
          brushSize={brushSize}
          brushOpacity={brushOpacity}
          strokeWidth={strokeWidth}
          onShapesChange={setShapes}
          onPositionChange={(x, y) => { setPosX(x); setPosY(y) }}
          onDimChange={(w, h) => { setCanvasW(w); setCanvasH(h) }}
        />

        <PropsPanel
          currentColor={currentColor}
          bgColor={bgColor}
          brushSize={brushSize}
          brushOpacity={brushOpacity}
          strokeWidth={strokeWidth}
          onColor={setCurrentColor}
          onSwap={swapColors}
          onBrushSize={setBrushSize}
          onOpacity={setBrushOpacity}
          onStrokeWidth={setStrokeWidth}
          shapes={shapes}
          layers={layers}
          onAddLayer={handleAddLayer}
          canvasW={canvasW}
          canvasH={canvasH}
          onResizeCanvas={handleResize}
        />
      </div>

      <StatusBar
        x={posX} y={posY}
        w={canvasW} h={canvasH}
        tool={TOOL_NAMES[currentTool] || currentTool}
        shapeCount={shapes.length}
        zoom={zoom}
        onZoomIn={() => setZoom(z => Math.min(z + 0.25, 4))}
        onZoomOut={() => setZoom(z => Math.max(z - 0.25, 0.1))}
        onZoomReset={() => setZoom(1)}
      />

      <Toast message={toast} />
    </div>
  )
}
