import { useState, useEffect, useRef, useCallback } from 'react'
import { api, storageKey } from '../utils/storage'
import './Pomodoro.css'

const MODES = {
  focus: { label: '专注', duration: 25 * 60, color: '#7c6bff' },
  short: { label: '短休', duration: 5 * 60, color: '#55cc88' },
  long:  { label: '长休', duration: 15 * 60, color: '#55aaff' },
}

const RING_RADIUS = 90
const RING_CIRC = 2 * Math.PI * RING_RADIUS

export default function Pomodoro() {
  const [mode, setMode] = useState('focus')
  const [timeLeft, setTimeLeft] = useState(MODES.focus.duration)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    api?.get(storageKey('pomodoro')).then((v) => setSessions(v || 0))
  }, [])

  const reset = useCallback((m) => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setTimeLeft(MODES[m].duration)
  }, [])

  const switchMode = (m) => {
    setMode(m)
    reset(m)
  }

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current)
          setRunning(false)
          if (mode === 'focus') {
            setSessions((s) => {
              const next = s + 1
              api?.set(storageKey('pomodoro'), next)
              return next
            })
          }
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, mode])

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(timeLeft % 60).padStart(2, '0')
  const progress = 1 - timeLeft / MODES[mode].duration

  return (
    <div className="pomodoro">
      <div className="mode-btns">
        {Object.entries(MODES).map(([k, v]) => (
          <button
            key={k}
            className={mode === k ? 'mode-btn active' : 'mode-btn'}
            onClick={() => switchMode(k)}
            style={mode === k ? { borderColor: v.color, color: v.color } : {}}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="ring-wrap">
        <svg width="220" height="220" className="ring">
          <circle cx="110" cy="110" r={RING_RADIUS} className="ring-bg" />
          <circle
            cx="110" cy="110" r={RING_RADIUS}
            className="ring-fg"
            stroke={MODES[mode].color}
            strokeDasharray={RING_CIRC}
            strokeDashoffset={RING_CIRC * (1 - progress)}
          />
        </svg>
        <div className="ring-time">{mm}:{ss}</div>
        <div className="ring-label">{MODES[mode].label}</div>
      </div>

      <div className="pomo-controls">
        <button className="ctrl-btn" onClick={() => setRunning((r) => !r)}>
          {running ? '⏸ 暂停' : '▶ 开始'}
        </button>
        <button className="ctrl-btn secondary" onClick={() => reset(mode)}>
          ↺ 重置
        </button>
      </div>

      <div className="sessions">
        今日专注：
        {Array.from({ length: Math.min(sessions, 12) }).map((_, i) => (
          <span key={i} className="dot" />
        ))}
        {sessions > 12 && <span className="sessions-num">+{sessions - 12}</span>}
        {sessions === 0 && <span className="text-dim">还没开始</span>}
      </div>
    </div>
  )
}
