import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, ArrowLeft, Award, BarChart3, Clock3, Code2, Flame,
  Keyboard, RotateCcw, Settings2, Target, Trophy, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { getRandomPassage } from './data/passages'
import { calculateStats } from './utils/calculations'
import { clearResults, getResults, saveResult } from './utils/storage'

const DURATIONS = [15, 30, 60, 120]
const LEVELS = ['Easy', 'Medium', 'Hard', 'Code']

function App() {
  const [page, setPage] = useState('test')
  const [duration, setDuration] = useState(30)
  const [level, setLevel] = useState('Medium')
  const [passage, setPassage] = useState(() => getRandomPassage('Medium'))
  const [typed, setTyped] = useState('')
  const [timeLeft, setTimeLeft] = useState(30)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [results, setResults] = useState(() => getResults())
  const inputRef = useRef(null)
  const textRef = useRef(null)

  const elapsed = duration - timeLeft
  const stats = useMemo(
    () => calculateStats(typed, passage, Math.max(elapsed, 1)),
    [typed, passage, elapsed],
  )
  const best = results.reduce((max, item) => Math.max(max, item.wpm), 0)
  const average = results.length
    ? Math.round(results.reduce((sum, item) => sum + item.wpm, 0) / results.length)
    : 0

  const resetTest = useCallback((nextLevel = level, nextDuration = duration) => {
    setLevel(nextLevel)
    setDuration(nextDuration)
    setTimeLeft(nextDuration)
    setPassage(getRandomPassage(nextLevel))
    setTyped('')
    setStarted(false)
    setFinished(false)
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [level, duration])

  const finishTest = useCallback(() => {
    setFinished(true)
    setStarted(false)
    const finalStats = calculateStats(typed, passage, Math.max(duration - timeLeft, 1))
    const result = {
      ...finalStats,
      date: new Date().toISOString(),
      duration,
      level,
    }
    setResults(saveResult(result))
  }, [typed, passage, duration, timeLeft, level])

  useEffect(() => {
    if (!started || finished) return undefined
    const timer = window.setInterval(() => {
      setTimeLeft(current => {
        if (current <= 1) {
          window.clearInterval(timer)
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [started, finished])

  useEffect(() => {
    if (started && timeLeft === 0 && !finished) finishTest()
  }, [started, timeLeft, finished, finishTest])

  useEffect(() => {
    if (typed.length >= passage.length && !finished && typed.length > 0) finishTest()
  }, [typed, passage, finished, finishTest])

  useEffect(() => {
    const handleKey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        resetTest()
      }
      if (event.key === 'Escape' && page !== 'test') setPage('test')
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [resetTest, page])

  const handleTyping = event => {
    if (finished) return
    const value = event.target.value.slice(0, passage.length)
    if (!started && value.length) setStarted(true)
    setTyped(value)
  }

  const focusTyping = () => {
    if (!finished) inputRef.current?.focus()
  }

  const renderPassage = () => passage.split('').map((character, index) => {
    let className = 'letter'
    if (index < typed.length) className += typed[index] === character ? ' correct' : ' incorrect'
    else if (index === typed.length) className += ' current'
    return <span className={className} key={`${index}-${character}`}>{character}</span>
  })

  const chartData = [...results].slice(0, 10).reverse().map((item, index) => ({
    test: index + 1,
    wpm: item.wpm,
    accuracy: item.accuracy,
  }))

  const handleClearHistory = () => {
    if (!window.confirm('Delete all saved typing results?')) return
    clearResults()
    setResults([])
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('test')} aria-label="TypingArena home">
          <span className="brand-mark"><Keyboard size={21} /></span>
          <span>typing<span className="brand-accent">arena</span><small>BETA</small></span>
        </button>
        <nav className="main-nav">
          <button className={page === 'test' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('test')}><Keyboard size={16} /> Test</button>
          <button className={page === 'stats' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('stats')}><BarChart3 size={16} /> Statistics</button>
        </nav>
        <div className="topbar-right"><span className="local-badge"><span /> Local session</span></div>
      </header>

      <main className="main-content">
        {page === 'test' ? (
          <>
            <section className="intro">
              <div>
                <div className="eyebrow"><Zap size={14} /> YOUR DAILY TYPING PRACTICE</div>
                <h1>Find your <span>flow.</span></h1>
                <p>A little practice every day makes a big difference.</p>
              </div>
              <div className="quick-stats">
                <div className="quick-stat"><Trophy size={17} /><div><strong>{best}</strong><small>BEST WPM</small></div></div>
                <div className="quick-stat"><Activity size={17} /><div><strong>{average}</strong><small>AVG. WPM</small></div></div>
                <div className="quick-stat"><Target size={17} /><div><strong>{results.length}</strong><small>TESTS</small></div></div>
              </div>
            </section>

            <section className="test-controls panel">
              <div className="control-group">
                <span className="control-label"><Clock3 size={14} /> TIME</span>
                <div className="segmented">
                  {DURATIONS.map(value => <button key={value} className={duration === value ? 'selected' : ''} onClick={() => resetTest(level, value)}>{value}s</button>)}
                </div>
              </div>
              <div className="control-divider" />
              <div className="control-group">
                <span className="control-label"><Settings2 size={14} /> MODE</span>
                <div className="segmented">
                  {LEVELS.map(value => <button key={value} className={level === value ? 'selected' : ''} onClick={() => resetTest(value, duration)}>{value === 'Code' && <Code2 size={13} />}{value}</button>)}
                </div>
              </div>
              <button className="icon-button refresh-button" onClick={() => resetTest()} title="New passage"><RotateCcw size={17} /></button>
            </section>

            <section className="typing-section">
              <div className="test-meta">
                <div className="timer-block"><span className="meta-label">TIME LEFT</span><strong className={timeLeft <= 5 ? 'urgent' : ''}>{timeLeft}<small>s</small></strong></div>
                <div className="live-metrics">
                  <div><span>WPM</span><strong>{started ? stats.wpm : '—'}</strong></div>
                  <div><span>ACCURACY</span><strong>{started ? `${stats.accuracy}%` : '—'}</strong></div>
                  <div><span>CHARACTERS</span><strong>{typed.length}</strong></div>
                </div>
              </div>

              {!finished ? (
                <div className="typing-card panel" onClick={focusTyping}>
                  <div className="typing-card-top"><span><span className="live-dot" /> {started ? 'TEST IN PROGRESS' : 'READY WHEN YOU ARE'}</span><span>{level.toUpperCase()} MODE</span></div>
                  <div className="passage" ref={textRef}>{renderPassage()}</div>
                  <textarea
                    ref={inputRef}
                    className="typing-input"
                    value={typed}
                    onChange={handleTyping}
                    onPaste={event => event.preventDefault()}
                    spellCheck="false"
                    autoCapitalize="off"
                    autoComplete="off"
                    aria-label="Type the passage shown above"
                  />
                  {!started && <button className="start-overlay" onClick={focusTyping}>Click here and start typing <kbd>⌨</kbd></button>}
                  <div className="typing-card-bottom"><span>Type the text above to begin</span><span><kbd>Tab</kbd> + <kbd>Enter</kbd> restart</span></div>
                </div>
              ) : (
                <div className="result-panel panel">
                  <div className="result-heading"><div className="result-icon"><Award size={25} /></div><div><span className="eyebrow">TEST COMPLETED</span><h2>Nice work. Keep going.</h2></div></div>
                  <div className="result-grid">
                    <ResultMetric label="WORDS PER MINUTE" value={stats.wpm} suffix="WPM" highlight />
                    <ResultMetric label="ACCURACY" value={stats.accuracy} suffix="%" />
                    <ResultMetric label="CORRECT" value={stats.correct} />
                    <ResultMetric label="INCORRECT" value={stats.incorrect} />
                  </div>
                  <div className="result-actions"><button className="primary-button" onClick={() => resetTest()}> <RotateCcw size={16} /> Try again</button><button className="secondary-button" onClick={() => setPage('stats')}>View statistics <ArrowLeft size={16} /></button></div>
                </div>
              )}
              <div className="typing-footer"><span><Flame size={15} /> Consistency beats intensity.</span><span>Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to restart</span></div>
            </section>
          </>
        ) : (
          <section className="statistics-page">
            <div className="page-heading"><div><div className="eyebrow"><BarChart3 size={14} /> YOUR PROGRESS</div><h1>Statistics<span>.</span></h1><p>Your practice history, all in one place.</p></div><button className="secondary-button" onClick={() => setPage('test')}><ArrowLeft size={16} /> Back to test</button></div>
            <div className="overview-grid">
              <StatCard icon={<Trophy />} label="PERSONAL BEST" value={best} suffix="WPM" />
              <StatCard icon={<Activity />} label="AVERAGE SPEED" value={average} suffix="WPM" />
              <StatCard icon={<Target />} label="TESTS COMPLETED" value={results.length} />
              <StatCard icon={<Flame />} label="BEST ACCURACY" value={`${results.length ? Math.max(...results.map(item => item.accuracy)) : 0}%`} />
            </div>
            <div className="chart-panel panel">
              <div className="section-title"><div><h2>Typing performance</h2><p>Your WPM across recent tests</p></div><span className="chart-legend"><i /> WPM</span></div>
              {chartData.length > 1 ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e2b714" stopOpacity={0.25} /><stop offset="95%" stopColor="#e2b714" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#303033" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="test" stroke="#777" tickLine={false} axisLine={false} /><YAxis stroke="#777" tickLine={false} axisLine={false} /><Tooltip contentStyle={{ background: '#222', border: '1px solid #393939', borderRadius: 8 }} /><Area type="monotone" dataKey="wpm" stroke="#e2b714" strokeWidth={2.5} fill="url(#wpmFill)" /></AreaChart></ResponsiveContainer></div> : <div className="empty-chart"><BarChart3 size={30} /><strong>Not enough data yet</strong><span>Complete at least two tests to see your progress chart.</span></div>}
            </div>
            <div className="history-panel panel">
              <div className="section-title"><div><h2>Recent tests</h2><p>Your latest typing sessions</p></div>{results.length > 0 && <button className="text-button" onClick={handleClearHistory}>Clear history</button>}</div>
              {results.length ? <div className="history-list"><div className="history-row history-header"><span>DATE</span><span>MODE</span><span>DURATION</span><span>WPM</span><span>ACCURACY</span></div>{results.map((item, index) => <div className="history-row" key={`${item.date}-${index}`}><span>{new Date(item.date).toLocaleString()}</span><span className="mode-pill">{item.level}</span><span>{item.duration}s</span><strong>{item.wpm}</strong><span>{item.accuracy}%</span></div>)}</div> : <div className="empty-history">Your completed tests will appear here.</div>}
            </div>
          </section>
        )}
      </main>
      <footer className="footer"><span>typing<span className="brand-accent">arena</span> <span className="copyright">© {new Date().getFullYear()}</span></span><span>Built for better typing, one test at a time.</span></footer>
    </div>
  )
}

function ResultMetric({ label, value, suffix = '', highlight = false }) {
  return <div className={`result-metric ${highlight ? 'highlight' : ''}`}><span>{label}</span><strong>{value}<small>{suffix}</small></strong></div>
}

function StatCard({ icon, label, value, suffix = '' }) {
  return <div className="stat-card panel"><div className="stat-icon">{icon}</div><span>{label}</span><strong>{value}<small>{suffix}</small></strong></div>
}

export default App