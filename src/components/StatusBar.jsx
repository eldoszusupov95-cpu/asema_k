import styles from './StatusBar.module.css'

export default function StatusBar({ x, y, w, h, tool, shapeCount, zoom, onZoomIn, onZoomOut, onZoomReset }) {
  return (
    <div className={styles.bar}>
      <span className={styles.item}>Позиция: <b>{x}</b>, <b>{y}</b></span>
      <span className={styles.item}>Холст: <b>{w}</b>×<b>{h}</b></span>
      <span className={styles.item}>Инструмент: <b>{tool}</b></span>
      <span className={styles.item}>Фигуралар: <b>{shapeCount}</b></span>
      <div className={styles.zoom}>
        <button className={styles.zBtn} onClick={onZoomOut}>−</button>
        <span className={styles.item}>{Math.round(zoom * 100)}%</span>
        <button className={styles.zBtn} onClick={onZoomIn}>+</button>
        <button className={`${styles.zBtn} ${styles.zReset}`} onClick={onZoomReset}>1:1</button>
      </div>
    </div>
  )
}
