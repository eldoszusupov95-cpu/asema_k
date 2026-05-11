import styles from './Header.module.css'

export default function Header({ onNew, onClear, onSave }) {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>⬡ PixelForge</div>

      <nav className={styles.menuBar}>
        <button className={styles.menuBtn} onClick={onNew}>Файл</button>
        <button className={styles.menuBtn} onClick={onClear}>Түзөтүү</button>
        <button className={styles.menuBtn} onClick={() => alert(
          '⌨️ БАСКЫЧТАР:\nP-Карандаш  B-Щётка  E-Өчүргүч\nL-Сызык  R-Тик бурч  C-Чөйрө\nT-Үч бурч  F-Толтуруу  X-Текст\n\nCtrl+Z — Артка\nCtrl+Y — Алдыга\nCtrl+S — Сактоо'
        )}>Жардам</button>
      </nav>

      <div className={styles.actions}>
        <button className={styles.btnGhost} onClick={onClear}>Тазалоо</button>
        <button className={styles.btnPrimary} onClick={onSave}>💾 Сактоо</button>
      </div>
    </header>
  )
}
