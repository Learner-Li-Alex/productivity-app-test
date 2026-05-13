import { useState, useEffect, useRef } from 'react'
import { api, todayISO, shiftDate } from '../utils/storage'
import './DailyLog.css'

const TODAY = todayISO()

export default function DailyLog() {
  const [date, setDate] = useState(TODAY)
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(true)
  const timerRef = useRef(null)

  useEffect(() => {
    api?.get(`log-${date}`).then((v) => { setText(v || ''); setSaved(true) })
    return () => clearTimeout(timerRef.current)
  }, [date])

  const handleChange = (e) => {
    const val = e.target.value
    setText(val)
    setSaved(false)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      api?.set(`log-${date}`, val)
      setSaved(true)
    }, 800)
  }

  const navigate = (delta) => {
    const next = shiftDate(date, delta)
    if (next <= TODAY) setDate(next)
  }

  return (
    <div className="dailylog">
      <div className="log-header">
        <div className="date-nav">
          <button onClick={() => navigate(-1)}>‹</button>
          <span className="log-date">{date}</span>
          <button onClick={() => navigate(1)} disabled={date === TODAY}>›</button>
        </div>
        <span className={saved ? 'save-status saved' : 'save-status saving'}>
          {saved ? '已保存' : '保存中…'}
        </span>
      </div>

      <textarea
        className="log-textarea"
        value={text}
        onChange={handleChange}
        placeholder={`记录今天的进展、思考、复盘…\n\n例如：\n✅ 完成了 xxx\n🤔 今天遇到的问题：\n💡 明天计划：`}
        spellCheck={false}
      />
    </div>
  )
}
