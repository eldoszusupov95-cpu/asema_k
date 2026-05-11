import { PALETTE } from '../utils/constants'
import styles from './PropsPanel.module.css'

export default function PropsPanel({
  currentColor, bgColor, brushSize, brushOpacity, strokeWidth,
  onColor, onSwap, onBrushSize, onOpacity, onStrokeWidth,
  shapes, layers, onAddLayer,
  canvasW, canvasH, onResizeCanvas,
}) {
  const hierClass = (type) => {
    if (type === 'Circle') return styles.hierCircle
    if (type === 'Rect') return styles.hierRect
    return styles.hierLine
  }

  return (
    <div className={styles.panel}>

      {/* COLORS */}
      <div className={styles.section}>
        <div className={styles.label}>Түс</div>
        <div className={styles.colorGrid}>
          {PALETTE.map(c => (
            <div
              key={c}
              className={`${styles.swatch} ${c === currentColor ? styles.swatchActive : ''}`}
              style={{ background: c }}
              onClick={() => onColor(c)}
              title={c}
            />
          ))}
        </div>
        <div className={styles.colorRow}>
          <input type="color" value={currentColor} onChange={e => onColor(e.target.value)} className={styles.colorPicker} />
          <input
            type="text"
            value={currentColor}
            onChange={e => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onColor(e.target.value) }}
            className={styles.colorHex}
            maxLength={7}
          />
        </div>
        <div className={styles.colorPreviews}>
          <span className={styles.previewLabel}>Алдыңкы</span>
          <div className={styles.colorPreview} style={{ background: currentColor }} />
          <span className={styles.previewLabel}>Фон</span>
          <div className={styles.colorPreview} style={{ background: bgColor, cursor: 'pointer' }} onClick={onSwap} title="Алмаштыруу" />
        </div>
      </div>

      {/* BRUSH */}
      <div className={styles.section}>
        <div className={styles.label}>Щётка</div>
        <SliderRow label="Өлчөм"    min={1}  max={80}  value={brushSize}    onChange={onBrushSize}    suffix="" />
        <SliderRow label="Ачыктык"  min={5}  max={100} value={Math.round(brushOpacity*100)} onChange={v => onOpacity(v/100)} suffix="%" />
        <SliderRow label="Чек"      min={0}  max={20}  value={strokeWidth}  onChange={onStrokeWidth}  suffix="" />
      </div>

      {/* SHAPE HIERARCHY */}
      <div className={styles.section}>
        <div className={styles.label}>Фигуралар иерархиясы</div>
        <div className={styles.hierarchy}>
          <div className={styles.hierRoot}>Shape</div>
          <div className={styles.hierNode}><span className={`${styles.hierType} ${styles.hierCircle}`}>Circle</span>cx, cy, r</div>
          <div className={styles.hierNode}><span className={`${styles.hierType} ${styles.hierRect}`}>Rect</span>x, y, w, h</div>
          <div className={styles.hierNode}><span className={`${styles.hierType} ${styles.hierLine}`}>Line</span>x1, y1, x2, y2</div>
        </div>

        <div className={styles.shapeCount}>Жалпы: <b>{shapes.length}</b></div>
        <div className={styles.shapeList}>
          {[...shapes].reverse().slice(0, 6).map(s => (
            <div key={s.id} className={styles.shapeItem}>
              <span className={`${styles.hierType} ${hierClass(s.typeName)}`}>{s.typeName}</span>
              <span className={styles.shapeInfo}>{s.info}</span>
            </div>
          ))}
        </div>
      </div>

      {/* LAYERS */}
      <div className={styles.section}>
        <div className={styles.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Катмарлар
          <button onClick={onAddLayer} className={styles.addBtn}>+</button>
        </div>
        <div className={styles.layerList}>
          {layers.map((l, i) => (
            <div key={i} className={`${styles.layerItem} ${i === layers.length - 1 ? styles.layerActive : ''}`}>
              <div className={styles.layerThumb} />
              <span className={styles.layerName}>{l}</span>
              <span className={styles.layerEye}>👁</span>
            </div>
          ))}
        </div>
      </div>

      {/* CANVAS SIZE */}
      <div className={styles.section}>
        <div className={styles.label}>Холст өлчөмү</div>
        <SizeInput id="cw" label="Туурасы" defaultValue={canvasW} />
        <SizeInput id="ch" label="Бийиктиги" defaultValue={canvasH} />
        <button
          className={styles.resizeBtn}
          onClick={() => {
            const w = +document.getElementById('cw').value
            const h = +document.getElementById('ch').value
            onResizeCanvas(w, h)
          }}
        >Өзгөртүү</button>
      </div>

    </div>
  )
}

function SliderRow({ label, min, max, value, onChange, suffix }) {
  return (
    <div className={styles.propRow}>
      <label className={styles.propLabel}>{label}</label>
      <input
        type="range" min={min} max={max} value={value}
        onChange={e => onChange(+e.target.value)}
        className={styles.slider}
      />
      <span className={styles.propVal}>{value}{suffix}</span>
    </div>
  )
}

function SizeInput({ id, label, defaultValue }) {
  return (
    <div className={styles.propRow}>
      <label className={styles.propLabel}>{label}</label>
      <input type="number" id={id} defaultValue={defaultValue} className={styles.numInput} />
    </div>
  )
}
