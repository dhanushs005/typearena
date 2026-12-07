import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, ArrowLeft, BarChart3, Clock3, Code2, Flame,
  Keyboard, RotateCcw, Settings2, Target, Trophy,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { getRandomPassage } from './data/passages'
import { calculateStats } from './utils/calculations'
import { clearResults, getResults, saveResult } from './utils/storage'

const DURATIONS = [15, 30, 60, 120]
const LEVELS = ['Easy', 'Medium', 'Hard', 'Code']

function formatSessionDate(isoDate) {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function groupPassageTokens(passage) {
  const tokens = []
  let index = 0

  while (index < passage.length) {
    if (passage[index] === ' ') {
      tokens.push({ type: 'space', start: index, text: ' ' })
      index += 1
      continue
    }

    let end = index
    while (end < passage.length && passage[end] !== ' ') {
      end += 1
    }
    tokens.push({ type: 'word', start: index, text: passage.slice(index, end) })
    index = end
  }

  return tokens
}

function App() {
  const [page, setPage] = useState('test')
  const [duration, setDuration] = useState(30)
  const [level, setLevel] = useState('Medium')
  const [passage, setPassage] = useState(() => getRandomPassage('Medium', '', 30))
  const [typed, setTyped] = useState('')
  const [timeLeft, setTimeLeft] = useState(30)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [results, setResults] = useState(() => getResults())

  const inputRef = useRef(null)
  const passageRef = useRef(null)
  const currentLetterRef = useRef(null)
  const startTimeRef = useRef(null)
  const finishedRef = useRef(false)

  const elapsed = duration - timeLeft
  const stats = useMemo(
    () => calculateStats(typed, passage, Math.max(elapsed, 1)),
    [typed, passage, elapsed],
  )

  const best = results.reduce((max, item) => Math.max(max, item.wpm), 0)
  const average = results.length
    ? Math.round(results.reduce((sum, item) => sum + item.wpm, 0) / results.length)
    : 0
  const bestAccuracy = results.length
    ? Math.max(...results.map(item => item.accuracy))
    : 0

  const tokens = useMemo(() => groupPassageTokens(passage), [passage])

  const resetTest = useCallback((nextLevel = level, nextDuration = duration) => {
    finishedRef.current = false
    startTimeRef.current = null
    setLevel(nextLevel)
    setDuration(nextDuration)
    setTimeLeft(nextDuration)
    setPassage(current => getRandomPassage(nextLevel, current, nextDuration))
    setTyped('')
    setStarted(false)
    setFinished(false)
    setLastResult(null)
    if (passageRef.current) passageRef.current.scrollTop = 0
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [level, duration])

  const finishTest = useCallback((forcedDurationElapsed = null) => {
    if (finishedRef.current) return
    finishedRef.current = true
    setFinished(true)
    setStarted(false)

    const measuredSeconds = forcedDurationElapsed ?? (
      startTimeRef.current
        ? Math.max((performance.now() - startTimeRef.current) / 1000, 1)
        : Math.max(duration - timeLeft, 1)
    )
    const finalStats = calculateStats(typed, passage, measuredSeconds)
    const previousBest = results.reduce((max, item) => Math.max(max, item.wpm), 0)
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...finalStats,
      date: new Date().toISOString(),
      duration,
      elapsed: Math.min(duration, Math.max(1, Math.round(measuredSeconds))),
      level,
    }

    setLastResult({
      ...entry,
      isNewBest: entry.wpm > 0 && entry.wpm > previousBest,
    })
    setResults(saveResult(entry))
  }, [typed, passage, duration, timeLeft, level, results])

  useEffect(() => {
    if (page === 'test' && !finished) {
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [page, finished])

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
    if (started && timeLeft === 0 && !finished) {
      finishTest(duration)
    }
  }, [started, timeLeft, finished, duration, finishTest])

  useEffect(() => {
    if (typed.length >= passage.length && !finished && typed.length > 0) {
      finishTest()
    }
  }, [typed, passage, finished, finishTest])

  useEffect(() => {
    if (!currentLetterRef.current || !passageRef.current) return
    currentLetterRef.current.scrollIntoView({ block: 'nearest' })
  }, [typed.length, passage])

  useEffect(() => {
    const handleKey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        if (page !== 'test') setPage('test')
        resetTest()
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        if (confirmClear) {
          setConfirmClear(false)
          return
        }
        if (page !== 'test') {
          setPage('test')
        } else {
          resetTest()
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [resetTest, page, confirmClear])

  const handleTyping = event => {
    if (finished) return
    const value = event.target.value.replace(/\r?\n/g, '').slice(0, passage.length)
    if (!started && value.length > 0) {
      startTimeRef.current = performance.now()
      setStarted(true)
    }
    setTyped(value)
  }

  const handleTextareaKeyDown = event => {
    if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
    }
  }

  const focusTyping = () => {
    if (!finished) inputRef.current?.focus()
  }

  const renderLetter = (character, index, extraClass = '') => {
    let className = `letter${extraClass}`
    if (index < typed.length) {
      className += typed[index] === character ? ' correct' : ' incorrect'
    } else if (index === typed.length) {
      className += ' current'
    }

    return (
      <span
        className={className}
        key={index}
        ref={index === typed.length ? currentLetterRef : null}
      >
        {character}
      </span>
    )
  }

  const chartData = [...results].slice(0, 10).reverse().map((item, index) => ({
    test: index + 1,
    wpm: item.wpm,
    accuracy: item.accuracy,
  }))

  const handleClearHistory = () => {
    clearResults()
    setResults([])
    setConfirmClear(false)
  }

  const displayResult = lastResult || {
    ...stats,
    level,
    duration,
    elapsed: Math.max(elapsed, 1),
    isNewBest: false,
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('test')} aria-label="TypingArena home">
          <span className="brand-mark"><Keyboard size={19} /></span>
          <span>typing<span className="brand-accent">arena</span></span>
        </button>

        <nav className="main-nav" aria-label="Primary navigation">
          <button
            className={page === 'test' ? 'nav-link active' : 'nav-link'}
            onClick={() => setPage('test')}
          >
            <Keyboard size={16} />
            <span>Test</span>
          </button>
          <button
            className={page === 'stats' ? 'nav-link active' : 'nav-link'}
            onClick={() => {
              setConfirmClear(false)
              setPage('stats')
            }}
          >
            <BarChart3 size={16} />
            <span>Statistics</span>
          </button>
        </nav>
      </header>

      <main className="main-content">
        {page === 'test' ? (
          <>
            <div className={`summary-strip${started && !finished ? ' dimmed' : ''}`}>
              <div className="summary-item">
                <Trophy size={15} />
                <span>BEST</span>
                <strong>{best}</strong>
                <small>WPM</small>
              </div>
              <div className="summary-item">
                <Activity size={15} />
                <span>AVG</span>
                <strong>{average}</strong>
                <small>WPM</small>
              </div>
              <div className="summary-item">
                <Target size={15} />
                <span>TESTS</span>
                <strong>{results.length}</strong>
              </div>
            </div>

            <section className={`test-controls panel${started && !finished ? ' dimmed' : ''}`}>
              <div className="control-group">
                <span className="control-label"><Clock3 size={14} /> TIME</span>
                <div className="segmented">
                  {DURATIONS.map(value => (
                    <button
                      key={value}
                      type="button"
                      className={duration === value ? 'selected' : ''}
                      onClick={() => resetTest(level, value)}
                    >
                      {value}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-divider" />

              <div className="control-group">
                <span className="control-label"><Settings2 size={14} /> MODE</span>
                <div className="segmented">
                  {LEVELS.map(value => (
                    <button
                      key={value}
                      type="button"
                      className={level === value ? 'selected' : ''}
                      onClick={() => resetTest(value, duration)}
                    >
                      {value === 'Code' && <Code2 size={13} />}
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="icon-button refresh-button"
                onClick={() => resetTest()}
                title="New passage (Ctrl+Enter)"
                aria-label="New passage"
              >
                <RotateCcw size={16} />
              </button>
            </section>

            <section className="typing-section">
              {!finished ? (
                <>
                  <div className="test-meta">
                    <div className="timer-block">
                      <span className="meta-label">TIME LEFT</span>
                      <strong className={started && timeLeft <= 5 ? 'urgent' : ''}>
                        {timeLeft}<small>s</small>
                      </strong>
                    </div>

                    <div className="live-metrics">
                      <div>
                        <span>WPM</span>
                        <strong>{started ? stats.wpm : '—'}</strong>
                      </div>
                      <div>
                        <span>ACCURACY</span>
                        <strong>{started ? `${stats.accuracy}%` : '—'}</strong>
                      </div>
                      <div>
                        <span>PROGRESS</span>
                        <strong>{typed.length}/{passage.length}</strong>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`typing-card panel${!isFocused ? ' unfocused' : ''}`}
                    onClick={focusTyping}
                  >
                    <div className="passage" ref={passageRef}>
                      {tokens.map(token => (
                        token.type === 'space'
                          ? renderLetter(' ', token.start, ' space')
                          : (
                            <span className="word" key={token.start}>
                              {token.text.split('').map((ch, offset) => renderLetter(ch, token.start + offset))}
                            </span>
                          )
                      ))}
                    </div>

                    <textarea
                      ref={inputRef}
                      className="typing-input"
                      value={typed}
                      onChange={handleTyping}
                      onKeyDown={handleTextareaKeyDown}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      onPaste={event => event.preventDefault()}
                      spellCheck="false"
                      autoCapitalize="off"
                      autoComplete="off"
                      aria-label="Type the passage shown above"
                    />

                    {!isFocused && (
                      <button type="button" className="focus-overlay" onClick={focusTyping}>
                        Click here to focus and type
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="result-panel panel">
                  <div className="result-heading">
                    <div>
                      <div className="result-title-row">
                        <h2>Results</h2>
                        {displayResult.isNewBest && (
                          <span className="best-tag"><Trophy size={13} /> New personal best</span>
                        )}
                      </div>
                      <p className="result-subtitle">
                        {displayResult.level} · {displayResult.elapsed}s
                        {displayResult.elapsed < displayResult.duration ? ` of ${displayResult.duration}s` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="result-grid">
                    <ResultMetric label="WORDS PER MINUTE" value={displayResult.wpm} suffix="WPM" highlight />
                    <ResultMetric label="ACCURACY" value={displayResult.accuracy} suffix="%" />
                    <ResultMetric label="CORRECT" value={displayResult.correct} />
                    <ResultMetric label="INCORRECT" value={displayResult.incorrect} />
                  </div>

                  <div className="result-actions">
                    <button type="button" className="primary-button" onClick={() => resetTest()}>
                      <RotateCcw size={15} /> Try again
                    </button>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        setConfirmClear(false)
                        setPage('stats')
                      }}
                    >
                      <BarChart3 size={15} /> View statistics
                    </button>
                  </div>
                </div>
              )}

              <div className="shortcut-hint">
                <span><kbd>Ctrl</kbd> + <kbd>Enter</kbd> or <kbd>Esc</kbd> to restart</span>
              </div>
            </section>
          </>
        ) : (
          <section className="statistics-page">
            <div className="page-heading">
              <h1>Statistics</h1>
              <button type="button" className="secondary-button" onClick={() => setPage('test')}>
                <ArrowLeft size={16} /> Back to test
              </button>
            </div>

            <div className="overview-grid">
              <StatCard icon={<Trophy size={17} />} label="PERSONAL BEST" value={best} suffix="WPM" />
              <StatCard icon={<Activity size={17} />} label="AVERAGE SPEED" value={average} suffix="WPM" />
              <StatCard icon={<Target size={17} />} label="TESTS COMPLETED" value={results.length} />
              <StatCard icon={<Flame size={17} />} label="BEST ACCURACY" value={`${bestAccuracy}%`} />
            </div>

            <div className="chart-panel panel">
              <div className="section-title">
                <h2>WPM history</h2>
                <span className="chart-legend"><i /> WPM</span>
              </div>
              {chartData.length > 1 ? (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#e2b714" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#e2b714" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#303033" strokeDasharray="3 5" vertical={false} />
                      <XAxis dataKey="test" stroke="#777" tickLine={false} axisLine={false} />
                      <YAxis stroke="#777" tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: '#1e1e1e',
                          border: '1px solid #393939',
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        labelFormatter={value => `Test #${value}`}
                        formatter={value => [`${value} WPM`, 'Speed']}
                      />
                      <Area
                        type="monotone"
                        dataKey="wpm"
                        stroke="#e2b714"
                        strokeWidth={2.5}
                        fill="url(#wpmFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="empty-chart">
                  <BarChart3 size={28} />
                  <strong>Not enough data yet</strong>
                  <span>Complete at least two tests to see your chart.</span>
                </div>
              )}
            </div>

            <div className="history-panel panel">
              <div className="section-title">
                <h2>Recent tests</h2>
                {results.length > 0 && (
                  confirmClear ? (
                    <div className="clear-confirm">
                      <button type="button" className="danger-text-button" onClick={handleClearHistory}>
                        Confirm clear
                      </button>
                      <button type="button" className="muted-text-button" onClick={() => setConfirmClear(false)}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="text-button" onClick={() => setConfirmClear(true)}>
                      Clear history
                    </button>
                  )
                )}
              </div>

              {results.length ? (
                <div className="history-list">
                  <div className="history-row history-header">
                    <span>DATE</span>
                    <span>MODE</span>
                    <span>DURATION</span>
                    <span>WPM</span>
                    <span>ACCURACY</span>
                  </div>
                  {results.map((item, index) => (
                    <div className="history-row" key={item.id || `${item.date}-${index}`}>
                      <span>{formatSessionDate(item.date)}</span>
                      <span className="mode-pill">{item.level}</span>
                      <span>{item.elapsed ?? item.duration}s</span>
                      <strong>{item.wpm}</strong>
                      <span>{item.accuracy}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-history">No completed tests yet.</div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function ResultMetric({ label, value, suffix = '', highlight = false }) {
  return (
    <div className={`result-metric ${highlight ? 'highlight' : ''}`}>
      <span>{label}</span>
      <strong>{value}{suffix && <small>{suffix}</small>}</strong>
    </div>
  )
}

function StatCard({ icon, label, value, suffix = '' }) {
  return (
    <div className="stat-card panel">
      <div className="stat-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}{suffix && <small>{suffix}</small>}</strong>
    </div>
  )
}

export default App
