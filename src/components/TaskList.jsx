import { useState, useEffect } from 'react'
import { api, storageKey } from '../utils/storage'
import './TaskList.css'

export default function TaskList() {
  const [tasks, setTasks] = useState([])
  const [input, setInput] = useState('')

  useEffect(() => {
    api?.get(storageKey('tasks')).then((v) => setTasks(v || []))
  }, [])

  const save = (next) => {
    setTasks(next)
    api?.set(storageKey('tasks'), next)
  }

  const add = () => {
    const text = input.trim()
    if (!text) return
    save([...tasks, { id: Date.now(), text, done: false }])
    setInput('')
  }

  const toggle = (id) => save(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  const remove = (id) => save(tasks.filter((t) => t.id !== id))

  const doneCount = tasks.filter((t) => t.done).length
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0

  return (
    <div className="tasklist">
      <div className="task-header">
        <h2>{new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })}</h2>
        {tasks.length > 0 && (
          <span className="task-progress">{doneCount}/{tasks.length} 完成</span>
        )}
      </div>

      {tasks.length > 0 && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      )}

      <div className="task-input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="添加任务… Enter 确认"
          className="task-input"
        />
        <button className="add-btn" onClick={add}>+</button>
      </div>

      <ul className="task-items">
        {tasks.length === 0 && (
          <li className="empty">今天还没有任务，加一个吧</li>
        )}
        {tasks.map((t) => (
          <li key={t.id} className={t.done ? 'task-item done' : 'task-item'}>
            <button className="check-btn" onClick={() => toggle(t.id)}>
              {t.done ? '✓' : ''}
            </button>
            <span className="task-text">{t.text}</span>
            <button className="del-btn" onClick={() => remove(t.id)}>×</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
