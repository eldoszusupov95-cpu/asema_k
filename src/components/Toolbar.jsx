import styles from './Toolbar.module.css'

const TOOLS = [
  {
    group: [
      { id: 'pencil',   label: 'Карандаш', key: 'P', icon: <svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg> },
      { id: 'brush',    label: 'Щётка',    key: 'B', icon: <svg viewBox="0 0 24 24"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 114.03 4.03l-8.06 8.08M7.07 14.94C3.79 16.3 2 19.54 2 22c2.46 0 5.7-1.79 7.06-5.07"/></svg> },
      { id: 'eraser',   label: 'Өчүргүч', key: 'E', icon: <svg viewBox="0 0 24 24"><path d="M20 20H7L3 16l10-10 8 8-4 4M6.5 17.5l5-5"/></svg> },
    ]
  },
  {
    group: [
      { id: 'line',     label: 'Сызык',     key: 'L', icon: <svg viewBox="0 0 24 24"><line x1="5" y1="19" x2="19" y2="5"/></svg> },
      { id: 'rect',     label: 'Тик бурч', key: 'R', icon: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/></svg> },
      { id: 'circle',   label: 'Чөйрө',    key: 'C', icon: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg> },
      { id: 'triangle', label: 'Үч бурч',  key: 'T', icon: <svg viewBox="0 0 24 24"><polygon points="12,3 21,21 3,21"/></svg> },
    ]
  },
  {
    group: [
      { id: 'fill',   label: 'Толтуруу', key: 'F', icon: <svg viewBox="0 0 24 24"><path d="M16.56 8.94L7.62 0l-1.5 1.5 2.38 2.38-5.44 5.44a1.49 1.49 0 000 2.12l5.5 5.5c.29.29.68.44 1.06.44s.77-.15 1.06-.44l5.88-5.88c.58-.58.58-1.53 0-2.12zM5.21 10L10 5.21 14.79 10H5.21z"/><path d="M19 11.5s-2 2.17-2 3.5c0 1.1.9 2 2 2s2-.9 2-2c0-1.33-2-3.5-2-3.5z"/></svg> },
      { id: 'text',   label: 'Текст',    key: 'X', icon: <svg viewBox="0 0 24 24"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg> },
      { id: 'select', label: 'Тандоо',  key: 'S', icon: <svg viewBox="0 0 24 24"><path d="M5 3l14 9-7 1-4 7z"/></svg> },
    ]
  },
]

export default function Toolbar({ currentTool, onTool, onUndo, onRedo }) {
  return (
    <div className={styles.toolbar}>
      {TOOLS.map((section, si) => (
        <div key={si} className={styles.group}>
          {section.group.map(t => (
            <button
              key={t.id}
              className={`${styles.toolBtn} ${currentTool === t.id ? styles.active : ''}`}
              onClick={() => onTool(t.id)}
              title={`${t.label} (${t.key})`}
            >
              <span className={styles.icon}>{t.icon}</span>
              <span className={styles.label}>{t.label}</span>
              <span className={styles.shortcut}>{t.key}</span>
            </button>
          ))}
          {si < TOOLS.length - 1 && <div className={styles.sep} />}
        </div>
      ))}

      <div className={styles.sep} />
      <div className={styles.group}>
        <button className={styles.toolBtn} onClick={onUndo} title="Артка (Ctrl+Z)">
          <span className={styles.icon}><svg viewBox="0 0 24 24"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 00-4-4H4"/></svg></span>
          <span className={styles.label}>Артка</span>
        </button>
        <button className={styles.toolBtn} onClick={onRedo} title="Алдыга (Ctrl+Y)">
          <span className={styles.icon}><svg viewBox="0 0 24 24"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 014-4h12"/></svg></span>
          <span className={styles.label}>Алдыга</span>
        </button>
      </div>
    </div>
  )
}
