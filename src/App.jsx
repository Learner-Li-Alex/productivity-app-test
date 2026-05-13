import { useState } from 'react'
import Pomodoro from './components/Pomodoro'
import TaskList from './components/TaskList'
import DailyLog from './components/DailyLog'
import './App.css'

const TABS = [
  { id: 'pomodoro', label: '🍅 番茄钟', Component: Pomodoro },
  { id: 'tasks',   label: '✅ 今日任务', Component: TaskList },
  { id: 'log',     label: '📝 每日日志', Component: DailyLog },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('pomodoro')
  const { Component } = TABS.find((t) => t.id === activeTab)

  return (
    <div className="app">
      <div className="titlebar">
        <span className="app-title">生产力</span>
        <div className="win-controls">
          <button onClick={() => window.api?.minimize()}>─</button>
          <button onClick={() => window.api?.close()}>✕</button>
        </div>
      </div>

      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={activeTab === t.id ? 'tab active' : 'tab'}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="content">
        <Component />
      </main>
    </div>
  )
}
