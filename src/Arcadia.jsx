import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Bell, BookOpen, Bookmark, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3,
  Flag, GraduationCap, LayoutDashboard, LockKeyhole, LogOut, Mail, Menu,
  Play, Search, Settings, Sparkles, Target, X,
} from 'lucide-react'
import './arcadia.css'

const QUIZZES = [
  { id: 'biology', subject: 'Biology', title: 'Cellular biology & genetics', description: 'From the building blocks of life to the language of DNA.', category: 'Life sciences', level: 'Intermediate', questions: 12, minutes: 18, image: 'photo-1530026405186-ed1f139313f8', accent: 'mint', questionsList: [
    { text: 'Which organelle is primarily responsible for producing ATP through cellular respiration?', choices: ['Golgi apparatus', 'Mitochondrion', 'Ribosome', 'Lysosome'], answer: 1, explanation: 'Mitochondria generate most of a cell’s ATP through oxidative phosphorylation.' },
    { text: 'During which phase of mitosis do chromosomes align at the cell’s equator?', choices: ['Prophase', 'Anaphase', 'Metaphase', 'Telophase'], answer: 2, explanation: 'In metaphase, chromosomes line up along the metaphase plate before being separated.' },
    { text: 'What is the complementary DNA sequence to 5′-ATGC-3′?', choices: ['5′-TACG-3′', '3′-TACG-5′', '3′-ATGC-5′', '5′-GCAT-3′'], answer: 1, explanation: 'DNA strands are complementary and antiparallel: A pairs with T, and G pairs with C.' },
    { text: 'What is the main role of messenger RNA (mRNA)?', choices: ['Store genetic information permanently', 'Carry instructions from DNA to ribosomes', 'Build the cell membrane', 'Break down glucose'], answer: 1, explanation: 'mRNA carries the transcribed genetic code from DNA to a ribosome for translation.' },
  ] },
  { id: 'physics', subject: 'Physics', title: 'Motion, forces & energy', description: 'A focused set on the principles that move our world.', category: 'Physical sciences', level: 'Intermediate', questions: 10, minutes: 15, image: 'photo-1635070041078-e363dbe005cb', accent: 'peach', questionsList: [
    { text: 'A car accelerates from rest at 3 m/s² for 4 seconds. What is its final speed?', choices: ['7 m/s', '12 m/s', '16 m/s', '24 m/s'], answer: 1, explanation: 'Using v = u + at: 0 + (3 × 4) = 12 m/s.' },
    { text: 'Which quantity is conserved in an isolated system during an elastic collision?', choices: ['Kinetic energy only', 'Momentum only', 'Both momentum and kinetic energy', 'Neither momentum nor kinetic energy'], answer: 2, explanation: 'Elastic collisions conserve both total momentum and total kinetic energy.' },
    { text: 'What is the SI unit of electrical resistance?', choices: ['Volt', 'Ampere', 'Watt', 'Ohm'], answer: 3, explanation: 'Electrical resistance is measured in ohms (Ω).' },
    { text: 'If the net force on an object doubles while its mass stays constant, its acceleration will:', choices: ['Stay the same', 'Double', 'Halve', 'Quadruple'], answer: 1, explanation: 'Newton’s second law, F = ma, means acceleration is directly proportional to net force.' },
  ] },
  { id: 'literature', subject: 'Literature', title: 'Reading between the lines', description: 'Explore voice, imagery, and the details that shape a story.', category: 'Humanities', level: 'Beginner', questions: 10, minutes: 14, image: 'photo-1455390582262-044cdead277a', accent: 'lilac', questionsList: [
    { text: 'A narrator who knows the thoughts of every character is described as:', choices: ['First person', 'Unreliable', 'Omniscient', 'Objective'], answer: 2, explanation: 'An omniscient narrator has knowledge of the inner lives of all characters.' },
    { text: '“The wind whispered through the trees” is an example of:', choices: ['Hyperbole', 'Personification', 'Alliteration', 'Onomatopoeia'], answer: 1, explanation: 'Personification gives a human quality, whispering, to the wind.' },
    { text: 'What is the central idea of a literary work commonly called?', choices: ['The setting', 'The theme', 'The climax', 'The premise'], answer: 1, explanation: 'A theme is the central idea or underlying message explored in a work.' },
    { text: 'Which element most directly creates tension in a story?', choices: ['Conflict', 'Exposition', 'Setting', 'Denouement'], answer: 0, explanation: 'Conflict introduces opposing forces and drives the story’s tension.' },
  ] },
  { id: 'algebra', subject: 'Mathematics', title: 'Algebra, made intuitive', description: 'Build fluency with equations, patterns, and problem solving.', category: 'Mathematics', level: 'Beginner', questions: 12, minutes: 16, image: 'photo-1509228468518-180dd4864904', accent: 'blue', questionsList: [
    { text: 'Solve for x: 3x + 7 = 22.', choices: ['3', '5', '7', '15'], answer: 1, explanation: 'Subtract 7 from both sides to get 3x = 15, then divide by 3: x = 5.' },
    { text: 'What is the slope of the line y = −2x + 5?', choices: ['5', '2', '−2', '−5'], answer: 2, explanation: 'In slope-intercept form y = mx + b, the coefficient m is the slope.' },
    { text: 'Which expression is equivalent to (x + 3)(x − 3)?', choices: ['x² + 9', 'x² − 6x + 9', 'x² − 9', 'x² + 6x − 9'], answer: 2, explanation: 'This is a difference of squares: (a + b)(a − b) = a² − b².' },
    { text: 'If f(x) = 2x², what is f(3)?', choices: ['12', '18', '36', '9'], answer: 1, explanation: 'Substitute 3 for x: 2 × 3² = 2 × 9 = 18.' },
  ] },
]

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'quizzes', label: 'Explore exams', icon: BookOpen },
  { id: 'progress', label: 'My progress', icon: Target },
]

function readStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}

function getInitials(name = 'Student') {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

export default function Arcadia() {
  const [user, setUser] = useState(null)
  const [screen, setScreen] = useState('dashboard')
  const [attempt, setAttempt] = useState(() => readStored('arcadia-attempt', null))
  const [history, setHistory] = useState(() => readStored('arcadia-history', []))
  const [databaseStatus, setDatabaseStatus] = useState('checking')
  const [activeQuizId, setActiveQuizId] = useState(null)
  const [result, setResult] = useState(() => readStored('arcadia-last-result', null))
  const [detailQuizId, setDetailQuizId] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All subjects')
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authError, setAuthError] = useState('')
  const activeQuiz = QUIZZES.find((quiz) => quiz.id === activeQuizId)
  const detailQuiz = QUIZZES.find((quiz) => quiz.id === detailQuizId)

  useEffect(() => { if (attempt) localStorage.setItem('arcadia-attempt', JSON.stringify(attempt)); else localStorage.removeItem('arcadia-attempt') }, [attempt])
  useEffect(() => { localStorage.setItem('arcadia-history', JSON.stringify(history)) }, [history])
  useEffect(() => { if (result) localStorage.setItem('arcadia-last-result', JSON.stringify(result)) }, [result])

  useEffect(() => {
    let cancelled = false
    fetch('/api/auth/me')
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (!cancelled && data?.user) setUser(data.user) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/health')
      .then((response) => response.json())
      .then((status) => { if (!cancelled) setDatabaseStatus(status.database) })
      .catch(() => { if (!cancelled) setDatabaseStatus('offline') })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!user?.email || user.isDemo) return undefined
    let cancelled = false
    fetch('/api/attempts')
      .then((response) => { if (!response.ok) throw new Error('Remote history unavailable'); return response.json() })
      .then(({ attempts }) => { if (!cancelled && Array.isArray(attempts)) setHistory(attempts) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user?.email, user?.isDemo])

  const tickAttempt = useEffectEvent(() => {
    setAttempt((current) => {
      if (!current || current.secondsLeft <= 0) return current
      if (current.secondsLeft === 1) {
        window.setTimeout(() => finishAttempt(current, activeQuiz), 0)
        return { ...current, secondsLeft: 0 }
      }
      return { ...current, secondsLeft: current.secondsLeft - 1 }
    })
  })

  useEffect(() => {
    if (screen !== 'exam' || !activeQuizId) return undefined
    const timer = window.setInterval(tickAttempt, 1000)
    return () => window.clearInterval(timer)
  }, [screen, activeQuizId])

  const filteredQuizzes = useMemo(() => QUIZZES.filter((quiz) => {
    const matchesSearch = `${quiz.title} ${quiz.subject} ${quiz.category}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (category === 'All subjects' || quiz.subject === category)
  }), [search, category])
  const totalQuestions = history.reduce((sum, item) => sum + item.total, 0)
  const averageScore = history.length ? Math.round(history.reduce((sum, item) => sum + item.percentage, 0) / history.length) : 0

  function finishAttempt(currentAttempt, quiz = activeQuiz) {
    if (!quiz) return
    const correct = quiz.questionsList.reduce((total, question, index) => total + (currentAttempt.answers[index] === question.answer ? 1 : 0), 0)
    const nextResult = { quizId: quiz.id, title: quiz.title, subject: quiz.subject, correct, total: quiz.questionsList.length, percentage: Math.round((correct / quiz.questionsList.length) * 100), answers: currentAttempt.answers, completedAt: new Date().toISOString() }
    setResult(nextResult)
    setHistory((previous) => [nextResult, ...previous].slice(0, 30))
    if (user?.email && !user.isDemo) {
      fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextResult),
      }).then((response) => {
        if (!response.ok) throw new Error('Attempt sync failed')
        setDatabaseStatus('connected')
      }).catch(() => setDatabaseStatus('unavailable'))
    }
    setAttempt(null)
    setScreen('results')
  }

  function startQuiz(quiz, resume = false) {
    setActiveQuizId(quiz.id)
    setDetailQuizId(null)
    if (!resume || attempt?.quizId !== quiz.id) setAttempt({ quizId: quiz.id, answers: {}, flagged: [], currentIndex: 0, secondsLeft: quiz.minutes * 60 })
    setScreen('exam')
  }

  function updateAttempt(change) { setAttempt((current) => current ? { ...current, ...change } : current) }
  async function logOut() {
    try { await fetch('/api/auth/logout', { method: 'POST' }) } catch {}
    setUser(null)
    setMenuOpen(false)
    setScreen('dashboard')
  }
  function navigate(nextScreen) { setScreen(nextScreen); setMobileNavOpen(false) }

  async function handleAuth(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')
    const name = String(form.get('name') || '').trim()
    if (!email || !password || (authMode === 'signup' && !name)) { setAuthError('Complete each field to continue.'); return }
    setAuthError('')
    try {
      const response = await fetch(`/api/auth/${authMode === 'signup' ? 'signup' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not sign in.')
      setUser(data.user)
      setScreen('dashboard')
    } catch (error) {
      setAuthError(error.message || 'Account service is unavailable. Check that the app and database are running.')
    }
  }

  function enterDemo() { setUser({ name: 'Alex Morgan', email: 'alex.morgan@example.com', isDemo: true }); setScreen('dashboard') }

  function renderAuth() {
    return <main className="auth-shell"><section className="auth-story"><div className="auth-brand"><span className="brand-mark"><GraduationCap size={19} /></span><span>arcadia</span></div><div className="story-copy"><span className="eyebrow light-eyebrow"><i /> YOUR NEXT CHAPTER STARTS HERE</span><h1>Make room<br />for <em>what’s next.</em></h1><p>A calmer way to prepare for the exams that move you forward.</p><div className="story-note"><span className="note-mark">A</span><span>Small steps. Strong foundations.<br />A little more confidence every day.</span></div></div><div className="story-footer"><span>LEARN WITH INTENTION</span><span>01 — 04</span></div></section><section className="auth-form-side"><div className="auth-topline"><span>STUDENT PORTAL</span><span>Already a member? <button className="text-button" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>{authMode === 'login' ? 'Create account' : 'Sign in'}</button></span></div><form className="auth-form" onSubmit={handleAuth}><span className="eyebrow">WELCOME {authMode === 'login' ? 'BACK' : 'ABOARD'}</span><h2>{authMode === 'login' ? 'Sign in to Arcadia' : 'Create your account'}</h2><p className="auth-intro">{authMode === 'login' ? 'Your study space is right where you left it.' : 'Build a study habit that works for you.'}</p>{authMode === 'signup' && <label className="field-label">Full name<div className="input-wrap"><GraduationCap size={17} /><input autoComplete="name" name="name" placeholder="Your name" /></div></label>}<label className="field-label">Email address<div className="input-wrap"><Mail size={17} /><input autoComplete="email" name="email" type="email" placeholder="you@example.com" /></div></label><label className="field-label">Password<div className="input-wrap"><LockKeyhole size={17} /><input autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} name="password" type="password" placeholder="At least 8 characters" minLength="8" /></div></label>{authError && <p className="form-error" role="alert">{authError}</p>}<div className="auth-options"><label className="check-label"><input type="checkbox" defaultChecked /> <span>Keep me signed in</span></label>{authMode === 'login' && <button className="text-button" type="button" onClick={() => setAuthError('Password reset is available through your school administrator.')}>Forgot password?</button>}</div><button className="button button-dark auth-submit" type="submit">{authMode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={17} /></button><div className="auth-divider"><span>OR</span></div><button className="button button-outline auth-submit" type="button" onClick={enterDemo}><Sparkles size={16} /> Explore as a demo student</button><p className="privacy-copy">By continuing, you agree to our <button className="text-button" type="button">Terms</button> and <button className="text-button" type="button">Privacy Policy</button>.</p></form><div className="auth-footnote">A FOCUSED PLACE TO FIND YOUR FLOW <span>© 2026 ARCADIA</span></div></section></main>
  }

  function renderSidebar() {
    return <>{mobileNavOpen && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}<aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}><button className="sidebar-brand" onClick={() => navigate('dashboard')}><span className="brand-mark"><GraduationCap size={19} /></span><span>arcadia</span></button><div className="workspace-switch"><span className="workspace-icon">A</span><span><strong>My workspace</strong><small>Student plan</small></span><ChevronDown size={14} /></div><span className="nav-label">STUDY SPACE</span><nav className="main-nav" aria-label="Main navigation">{NAV_ITEMS.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${screen === id || (screen === 'results' && id === 'progress') ? 'active' : ''}`} onClick={() => navigate(id)}><Icon size={17} /><span>{label}</span>{id === 'quizzes' && <span className="nav-count">{QUIZZES.length}</span>}</button>)}</nav><div className="sidebar-promo"><span className="promo-icon"><Sparkles size={16} /></span><strong>A little progress<br />goes a long way.</strong><p>Keep showing up. Your future self will thank you.</p><button onClick={() => navigate('progress')}>View your progress <ArrowRight size={14} /></button></div><div className="sidebar-bottom"><button className={`nav-item ${screen === 'settings' ? 'active' : ''}`} onClick={() => navigate('settings')}><Settings size={17} /><span>Settings</span></button><button className="sidebar-logout" onClick={logOut}><LogOut size={16} /><span>Sign out</span></button><div className="sidebar-user"><span className="avatar">{getInitials(user?.name)}</span><span><strong>{user?.name}</strong><small>Personal account</small></span><button aria-label="Account menu" className="sidebar-user-menu" onClick={() => setMenuOpen(!menuOpen)}><MoreIcon /></button></div></div></aside></>
  }

  function renderHeader() {
    const pageName = screen === 'dashboard' ? 'Overview' : screen === 'quizzes' ? 'Explore exams' : screen === 'progress' ? 'My progress' : screen === 'settings' ? 'Settings' : screen === 'exam' ? 'Exam in progress' : 'Results'
    return <header className="topbar"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(!mobileNavOpen)}><Menu size={19} /></button><div className="breadcrumb"><span>Arcadia</span><span className="crumb-slash">/</span><strong>{pageName}</strong></div><div className="top-actions"><label className="global-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} onFocus={() => screen !== 'quizzes' && navigate('quizzes')} placeholder="Search subjects or exams" /><kbd>⌘ K</kbd></label><button className="icon-button notification-button" aria-label="Notifications" onClick={(event) => event.currentTarget.classList.toggle('has-notice')}><Bell size={18} /><i /></button><div className="profile-wrap"><button className="profile-button" onClick={() => setMenuOpen(!menuOpen)}><span className="avatar">{getInitials(user?.name)}</span><span className="profile-name">{user?.name}</span><ChevronDown size={14} /></button>{menuOpen && <div className="profile-menu"><div className="menu-user"><strong>{user?.name}</strong><span>{user?.email}</span></div><button onClick={() => { navigate('settings'); setMenuOpen(false) }}><Settings size={15} /> Account settings</button><button onClick={logOut}><LogOut size={15} /> Sign out</button></div>}</div></div></header>
  }

  function renderDashboard() {
    const recent = history.slice(0, 3)
    const recommended = QUIZZES.filter((quiz) => !history.some((item) => item.quizId === quiz.id)).slice(0, 2)
    return <div className="page-content dashboard-page"><section className="welcome-row"><div><span className="eyebrow">MONDAY, DECEMBER 8, 2026</span><h1>Good morning, {user?.name?.split(' ')[0] || 'there'} <span className="welcome-sun">✳</span></h1><p>One good session can change your whole week.</p></div><button className="button button-dark" onClick={() => navigate('quizzes')}>Find your next exam <ArrowRight size={16} /></button></section>{attempt && <button className="resume-banner" onClick={() => startQuiz(QUIZZES.find((quiz) => quiz.id === attempt.quizId), true)}><span className="resume-symbol"><Play size={16} fill="currentColor" /></span><span><strong>Pick up where you left off</strong><small>{QUIZZES.find((quiz) => quiz.id === attempt.quizId)?.title || 'Your practice exam'} · {Object.keys(attempt.answers).length} answers saved</small></span><span className="resume-cta">Resume exam <ArrowRight size={15} /></span></button>}<section className="stats-row" aria-label="Study statistics"><article className="stat-card"><span className="stat-icon stat-green"><BookOpen size={17} /></span><span className="stat-label">EXAMS COMPLETED</span><strong>{history.length.toString().padStart(2, '0')}</strong><span className="stat-foot">{history.length ? `${totalQuestions} questions answered` : 'Your first one is waiting'}</span></article><article className="stat-card"><span className="stat-icon stat-orange"><Target size={17} /></span><span className="stat-label">AVERAGE SCORE</span><strong>{history.length ? `${averageScore}%` : '—'}</strong><span className="stat-foot">{history.length ? 'Across completed exams' : 'Start an exam to track it'}</span></article><article className="stat-card"><span className="stat-icon stat-blue"><CalendarDays size={17} /></span><span className="stat-label">STUDY STREAK</span><strong>{history.length ? Math.min(history.length + 1, 7) : 0} <small>days</small></strong><span className="stat-foot">{history.length ? 'You’re building a rhythm' : 'A fresh start begins today'}</span></article><article className="stat-card stat-goal"><span className="goal-top"><span className="stat-label">WEEKLY GOAL</span><span>{Math.min(history.length, 4)} / 4</span></span><div className="goal-track"><span style={{ width: `${Math.min(history.length / 4, 1) * 100}%` }} /></div><span className="stat-foot">{history.length >= 4 ? 'Goal reached. Lovely work.' : `${4 - Math.min(history.length, 4)} sessions to reach your goal`}</span><div className="goal-mini-mark">✳</div></article></section><section className="dashboard-grid"><div className="section-block exams-block"><div className="section-heading"><div><span className="eyebrow">A GOOD PLACE TO BEGIN</span><h2>Picked for you</h2></div><button className="link-button" onClick={() => navigate('quizzes')}>All exams <ArrowRight size={15} /></button></div><div className="quiz-stack">{recommended.length ? recommended.map((quiz) => <QuizRow key={quiz.id} quiz={quiz} onOpen={() => setDetailQuizId(quiz.id)} />) : <div className="empty-inset"><CheckCircle2 size={20} /><span>You’ve explored everything. Browse again to keep practicing.</span><button className="link-button" onClick={() => navigate('quizzes')}>Browse exams <ArrowRight size={15} /></button></div>}</div><button className="browse-line" onClick={() => navigate('quizzes')}><span>Explore the full exam library</span><ArrowRight size={15} /></button></div><div className="section-block activity-block"><div className="section-heading"><div><span className="eyebrow">YOUR LEARNING, AT A GLANCE</span><h2>Recent activity</h2></div><button className="icon-link" aria-label="View progress" onClick={() => navigate('progress')}><ArrowUpRight size={17} /></button></div>{recent.length ? <div className="activity-list">{recent.map((item, index) => <button className="activity-item" key={`${item.completedAt}-${index}`} onClick={() => { setResult(item); navigate('results') }}><span className="activity-mark">{item.subject.slice(0, 1)}</span><span className="activity-meta"><strong>{item.title}</strong><small>{new Date(item.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {item.total} questions</small></span><span className={`score-pill ${item.percentage >= 70 ? 'score-good' : 'score-low'}`}>{item.percentage}%</span><ChevronRight size={15} /></button>)}</div> : <div className="activity-empty"><span className="empty-line-icon"><BookOpen size={19} /></span><strong>Your story starts with one session.</strong><p>Complete an exam and your activity will show up here.</p><button className="link-button" onClick={() => navigate('quizzes')}>Find an exam <ArrowRight size={14} /></button></div>}<div className="quote-card"><span>“</span><p>Consistency is quieter than motivation, and twice as powerful.</p><small>A NOTE TO YOUR FUTURE SELF</small></div></div></section><section className="bottom-callout"><div className="callout-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><span>✳</span></div><div><span className="eyebrow">MAKE IT A GOOD STUDY DAY</span><h2>Curiosity looks good on you.</h2><p>Pick a subject, take your time, and see what you already know.</p></div><button className="button button-outline" onClick={() => navigate('quizzes')}>Browse subjects <ArrowRight size={16} /></button></section></div>
  }

  function renderQuizzes() {
    const subjects = ['All subjects', ...new Set(QUIZZES.map((quiz) => quiz.subject))]
    return <div className="page-content library-page"><section className="page-intro"><span className="eyebrow">THE EXAM LIBRARY</span><h1>Find your next <em>aha.</em></h1><p>Thoughtful practice, made for the way you learn.</p></section><div className="library-tools"><div className="library-search"><Search size={17} /><input aria-label="Search exams" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search exams, subjects, topics..." />{search && <button aria-label="Clear search" onClick={() => setSearch('')}><X size={15} /></button>}</div><div className="subject-tabs" role="group" aria-label="Filter by subject">{subjects.map((subject) => <button key={subject} className={category === subject ? 'selected' : ''} onClick={() => setCategory(subject)}>{subject}</button>)}</div></div><div className="results-line"><span>{filteredQuizzes.length} exams to explore</span><span>Sorted by <strong>recommended</strong><ChevronDown size={14} /></span></div>{filteredQuizzes.length ? <div className="quiz-grid">{filteredQuizzes.map((quiz, index) => <QuizCard key={quiz.id} quiz={quiz} index={index} onOpen={() => setDetailQuizId(quiz.id)} />)}</div> : <div className="no-results"><Search size={22} /><h3>No exams found</h3><p>Try a different search or subject.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('All subjects') }}>Clear filters</button></div>}<div className="library-footnote"><CircleHelp size={15} /><span>Every practice exam can be retaken. Your best learning happens one question at a time.</span></div></div>
  }

  function renderProgress() {
    const subjectScores = QUIZZES.map((quiz) => { const scores = history.filter((item) => item.quizId === quiz.id); return { subject: quiz.subject, percentage: scores.length ? Math.round(scores.reduce((sum, item) => sum + item.percentage, 0) / scores.length) : 0, count: scores.length } })
    const bars = history.slice(0, 7).reverse()
    return <div className="page-content progress-page"><section className="page-intro"><span className="eyebrow">YOUR LEARNING JOURNAL</span><h1>Look how far <em>you’ve come.</em></h1><p>Every attempt is a step forward. Here’s the picture so far.</p></section><div className="progress-summary"><article><span className="eyebrow">EXAMS FINISHED</span><strong>{history.length}</strong><small>practice sessions</small></article><article><span className="eyebrow">AVERAGE SCORE</span><strong>{history.length ? `${averageScore}%` : '—'}</strong><small>across every subject</small></article><article><span className="eyebrow">QUESTIONS ANSWERED</span><strong>{totalQuestions}</strong><small>and counting</small></article><article className="progress-note"><span className="progress-note-icon"><Sparkles size={17} /></span><strong>{history.length ? 'Look at that momentum.' : 'Your first step counts.'}</strong><p>{history.length ? 'You’re showing up for your goals. Keep that feeling.' : 'Take any practice exam to start your learning journal.'}</p></article></div><div className="progress-layout"><section className="progress-panel"><div className="section-heading"><div><span className="eyebrow">A LITTLE PERSPECTIVE</span><h2>Recent scores</h2></div><span className="chart-legend"><i /> Score</span></div>{bars.length ? <div className="score-chart" role="img" aria-label="Recent exam scores"><div className="chart-guides"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div className="chart-columns">{bars.map((item, index) => <div className="chart-column" key={`${item.completedAt}-${index}`}><div className="bar-value">{item.percentage}%</div><div className="chart-bar" style={{ height: `${Math.max(item.percentage, 6)}%` }} /><small>{new Date(item.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></div>)}</div></div> : <div className="chart-empty"><div className="empty-chart-lines"><span /><span /><span /><span /></div><p>Your score history will take shape after your first practice exam.</p><button className="link-button" onClick={() => navigate('quizzes')}>Find an exam <ArrowRight size={14} /></button></div>}</section><section className="progress-panel subject-panel"><div className="section-heading"><div><span className="eyebrow">BY SUBJECT</span><h2>Strengths in progress</h2></div></div><div className="subject-progress">{subjectScores.map((item, index) => <div className="subject-progress-item" key={item.subject}><div><span className={`subject-dot subject-dot-${index}`} /><strong>{item.subject}</strong><span>{item.count ? `${item.count} ${item.count === 1 ? 'exam' : 'exams'}` : 'Not started'}</span></div><div className="subject-track"><span style={{ width: `${item.percentage}%` }} /></div><small>{item.count ? `${item.percentage}%` : '—'}</small></div>)}</div></section></div><section className="history-table-wrap"><div className="section-heading"><div><span className="eyebrow">ALL SESSIONS</span><h2>Exam history</h2></div></div>{history.length ? <div className="history-table"><div className="history-head"><span>EXAM</span><span>DATE</span><span>RESULT</span><span>STATUS</span><span /></div>{history.map((item, index) => <button className="history-row" key={`${item.completedAt}-row-${index}`} onClick={() => { setResult(item); navigate('results') }}><span><span className="history-icon">{item.subject.slice(0, 1)}</span><strong>{item.title}</strong></span><span>{new Date(item.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span>{item.correct} / {item.total} correct</span><span><i className={`history-status ${item.percentage >= 70 ? 'status-done' : 'status-review'}`} />{item.percentage >= 70 ? 'Looking good' : 'Keep practicing'}</span><ChevronRight size={15} /></button>)}</div> : <div className="history-empty">No completed exams yet. Your sessions will appear here.</div>}</section></div>
  }

  function renderExam() {
    if (!activeQuiz || !attempt) return <div className="page-content"><button className="link-button" onClick={() => navigate('quizzes')}>Back to exams <ArrowRight size={15} /></button></div>
    const question = activeQuiz.questionsList[attempt.currentIndex]
    const minutes = Math.floor(attempt.secondsLeft / 60).toString().padStart(2, '0')
    const seconds = (attempt.secondsLeft % 60).toString().padStart(2, '0')
    const answered = Object.keys(attempt.answers).length
    return <div className="exam-screen"><div className="exam-topline"><button className="exam-exit" onClick={() => navigate('dashboard')}><ChevronLeft size={17} /> Exit exam</button><span className="exam-title-small">{activeQuiz.title}</span><span className={`timer ${attempt.secondsLeft < 60 ? 'timer-urgent' : ''}`}><Clock3 size={16} /> {minutes}:{seconds}</span></div><div className="exam-progress-track"><span style={{ width: `${((attempt.currentIndex + 1) / activeQuiz.questionsList.length) * 100}%` }} /></div><div className="exam-layout"><main className="question-panel"><div className="question-top"><span className="eyebrow">{activeQuiz.subject.toUpperCase()} · QUESTION {String(attempt.currentIndex + 1).padStart(2, '0')} OF {String(activeQuiz.questionsList.length).padStart(2, '0')}</span><button className={`flag-button ${attempt.flagged.includes(attempt.currentIndex) ? 'flagged' : ''}`} onClick={() => updateAttempt({ flagged: attempt.flagged.includes(attempt.currentIndex) ? attempt.flagged.filter((value) => value !== attempt.currentIndex) : [...attempt.flagged, attempt.currentIndex] })}><Flag size={16} /> {attempt.flagged.includes(attempt.currentIndex) ? 'Flagged' : 'Flag for review'}</button></div><div className="question-content"><span className="question-index">{String(attempt.currentIndex + 1).padStart(2, '0')}</span><h1>{question.text}</h1><p>Choose the best answer.</p><div className="answer-options">{question.choices.map((choice, index) => <button key={choice} className={`answer-option ${attempt.answers[attempt.currentIndex] === index ? 'answer-selected' : ''}`} onClick={() => updateAttempt({ answers: { ...attempt.answers, [attempt.currentIndex]: index } })}><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{choice}</span>{attempt.answers[attempt.currentIndex] === index && <Check size={17} />}</button>)}</div></div><div className="question-footer"><span>{answered} of {activeQuiz.questionsList.length} answered</span><div><button className="button button-outline" disabled={attempt.currentIndex === 0} onClick={() => updateAttempt({ currentIndex: attempt.currentIndex - 1 })}><ChevronLeft size={16} /> Previous</button>{attempt.currentIndex < activeQuiz.questionsList.length - 1 ? <button className="button button-dark" onClick={() => updateAttempt({ currentIndex: attempt.currentIndex + 1 })}>Next question <ChevronRight size={16} /></button> : <button className="button button-dark" onClick={() => finishAttempt(attempt)}>Finish exam <Check size={16} /></button>}</div></div></main><aside className="question-rail"><div className="rail-heading"><span>QUESTIONS</span><span>{answered}/{activeQuiz.questionsList.length}</span></div><div className="question-numbers">{activeQuiz.questionsList.map((item, index) => <button key={item.text} className={`${attempt.currentIndex === index ? 'number-current' : ''} ${attempt.answers[index] !== undefined ? 'number-answered' : ''} ${attempt.flagged.includes(index) ? 'number-flagged' : ''}`} onClick={() => updateAttempt({ currentIndex: index })} aria-label={`Question ${index + 1}${attempt.answers[index] !== undefined ? ', answered' : ''}${attempt.flagged.includes(index) ? ', flagged' : ''}`}>{index + 1}</button>)}</div><div className="rail-legend"><span><i className="legend-current" />Current</span><span><i className="legend-answered" />Answered</span><span><i className="legend-flag" />Flagged</span></div><div className="rail-note"><Clock3 size={16} /><span>Your answers save automatically. You can return to any question before finishing.</span></div><button className="finish-link" onClick={() => finishAttempt(attempt)}>Finish and see results <ArrowRight size={14} /></button></aside></div></div>
  }

  function renderResults() {
    if (!result) return <div className="page-content"><h2>No results yet</h2><button className="button button-dark" onClick={() => navigate('quizzes')}>Explore exams <ArrowRight size={15} /></button></div>
    const quiz = QUIZZES.find((item) => item.id === result.quizId)
    return <div className="page-content result-page"><button className="back-link" onClick={() => navigate('dashboard')}><ChevronLeft size={16} /> Back to overview</button><div className="result-hero"><div className="result-copy"><span className="eyebrow">EXAM COMPLETE · {new Date(result.completedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</span><h1>{result.percentage >= 70 ? 'That’s a strong showing.' : 'Every try makes you stronger.'}</h1><p>{result.percentage >= 70 ? 'You’re building a solid understanding. Take a moment to see what clicked.' : 'You’ve found exactly what to focus on next. Review your answers, then give it another go.'}</p><div className="result-actions"><button className="button button-dark" onClick={() => quiz && startQuiz(quiz)}>Try again <ArrowRight size={16} /></button><button className="button button-outline" onClick={() => navigate('progress')}>View progress <ArrowUpRight size={16} /></button></div></div><div className="score-orb"><span>YOUR SCORE</span><strong>{result.percentage}<small>%</small></strong><span>{result.correct} / {result.total} CORRECT</span><div className="orb-ring" /></div></div><div className="result-breakdown"><div className="section-heading"><div><span className="eyebrow">A CLOSER LOOK</span><h2>Question review</h2></div><span className="review-count"><CheckCircle2 size={15} /> {result.correct} correct · {result.total - result.correct} to revisit</span></div><div className="review-list">{(quiz?.questionsList || []).map((question, index) => { const selected = result.answers[index]; const isCorrect = selected === question.answer; return <article className="review-item" key={question.text}><div className={`review-status ${isCorrect ? 'review-correct' : 'review-incorrect'}`}>{isCorrect ? <Check size={16} /> : <X size={16} />}</div><div className="review-body"><span className="eyebrow">QUESTION {String(index + 1).padStart(2, '0')}</span><h3>{question.text}</h3><p className={isCorrect ? 'review-answer-right' : 'review-answer-wrong'}>{selected === undefined ? 'No answer selected' : `Your answer: ${question.choices[selected]}`}</p>{!isCorrect && <p className="correct-answer">Correct answer: {question.choices[question.answer]}</p>}<p className="explanation">{question.explanation}</p></div><span className={`review-label ${isCorrect ? 'review-label-good' : 'review-label-low'}`}>{isCorrect ? 'Correct' : 'Review'}</span></article>})}</div><div className="result-next"><span className="result-next-icon"><Sparkles size={17} /></span><span><strong>Learning is a practice, not a performance.</strong><small>You can retake this exam any time, or move on to a new subject.</small></span><button className="link-button" onClick={() => navigate('quizzes')}>Explore more <ArrowRight size={15} /></button></div></div></div>
  }

  function renderSettings() {
    const databaseMessage = {
      checking: 'Checking MongoDB connection…',
      connected: 'Connected. Completed exam history is saved to MongoDB.',
      not_configured: 'Not configured. Set MONGODB_URI in .env to enable MongoDB history.',
      unavailable: 'Unavailable. Exam history remains in this browser until the connection recovers.',
      offline: 'API offline. Exam history remains in this browser.',
    }[databaseStatus] || 'MongoDB status is unknown.'

    return (
      <div className="page-content settings-page">
        <section className="page-intro">
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1>A space that feels <em>like yours.</em></h1>
          <p>Manage your profile and study preferences.</p>
        </section>
        <section className="settings-panel">
          <div className="settings-heading">
            <span className="avatar avatar-large">{getInitials(user?.name)}</span>
            <div><h2>{user?.name}</h2><p>{user?.email}</p></div>
            <span className="demo-chip">STUDENT</span>
          </div>
          <div className="settings-row">
            <div><strong>Profile name</strong><small>The name shown in your study space</small></div>
            <input aria-label="Profile name" value={user?.name || ''} onChange={(event) => setUser((previous) => ({ ...previous, name: event.target.value }))} />
          </div>
          <div className="settings-row">
            <div><strong>Email address</strong><small>Your account sign-in email</small></div>
            <span className="settings-readonly">{user?.email}</span>
          </div>
          <div className="settings-row">
            <div><strong>Weekly study goal</strong><small>Set a gentle target for your week</small></div>
            <select defaultValue="4 sessions"><option>2 sessions</option><option>3 sessions</option><option>4 sessions</option><option>5 sessions</option><option>7 sessions</option></select>
          </div>
          <div className="settings-row">
            <div><strong>Study reminders</strong><small>A small nudge to keep your rhythm</small></div>
            <label className="toggle"><input type="checkbox" defaultChecked /><span /></label>
          </div>
          <div className="settings-account-note">
            <CircleHelp size={16} />
            <span><strong>{databaseMessage}</strong> Accounts are saved in MongoDB with salted password hashes; passwords are never stored as plain text.</span>
          </div>
          <button className="button button-outline settings-logout" onClick={logOut}><LogOut size={16} /> Sign out of Arcadia</button>
        </section>
      </div>
    )
  }

  if (!user) return renderAuth()
  return <div className="app-shell">{renderSidebar()}<div className="main-area">{renderHeader()}{screen === 'dashboard' && renderDashboard()}{screen === 'quizzes' && renderQuizzes()}{screen === 'progress' && renderProgress()}{screen === 'exam' && renderExam()}{screen === 'results' && renderResults()}{screen === 'settings' && renderSettings()}<footer className="app-footer"><span>ARCADIA · A LITTLE CLOSER EVERY DAY</span><span>MADE FOR THE WAY YOU LEARN <b>✳</b></span></footer></div>{detailQuiz && <QuizModal quiz={detailQuiz} onClose={() => setDetailQuizId(null)} onStart={() => startQuiz(detailQuiz)} />}</div>
}

function QuizRow({ quiz, onOpen }) {
  return <button className="quiz-row" onClick={onOpen}><img src={`https://images.unsplash.com/${quiz.image}?auto=format&fit=crop&w=160&q=80`} alt="" /><span className="quiz-row-text"><small>{quiz.subject.toUpperCase()} <i /> {quiz.level.toUpperCase()}</small><strong>{quiz.title}</strong><span>{quiz.questionsList.length} questions <i /> {quiz.minutes} min</span></span><span className="row-arrow"><ArrowUpRight size={17} /></span></button>
}

function QuizCard({ quiz, index, onOpen }) {
  return <article className={`quiz-card quiz-card-${quiz.accent}`} style={{ '--card-index': index }}><button className="quiz-image-button" onClick={onOpen} aria-label={`View ${quiz.title} details`}><img src={`https://images.unsplash.com/${quiz.image}?auto=format&fit=crop&w=720&q=85`} alt="" /><span className="image-tag">{quiz.category}</span><span className="image-bookmark"><Bookmark size={15} /></span></button><div className="quiz-card-body"><div className="quiz-card-meta"><span>{quiz.subject}</span><span>{quiz.level}</span></div><button className="quiz-card-title" onClick={onOpen}>{quiz.title}</button><p>{quiz.description}</p><div className="quiz-card-foot"><span><CircleHelp size={14} /> {quiz.questionsList.length} questions</span><span><Clock3 size={14} /> {quiz.minutes} min</span><button className="card-play" onClick={onOpen} aria-label={`Start ${quiz.title}`}><ArrowRight size={16} /></button></div></div></article>
}

function QuizModal({ quiz, onClose, onStart }) {
  useEffect(() => {
    function onKeyDown(event) { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="quiz-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close icon-button" aria-label="Close details" onClick={onClose}><X size={18} /></button><img className="modal-image" src={`https://images.unsplash.com/${quiz.image}?auto=format&fit=crop&w=1000&q=85`} alt="" /><div className="modal-content"><span className="eyebrow">{quiz.subject.toUpperCase()} · {quiz.category.toUpperCase()}</span><h2 id="modal-title">{quiz.title}</h2><p>{quiz.description}</p><div className="modal-facts"><span><CircleHelp size={16} /><strong>{quiz.questionsList.length}</strong> questions</span><span><Clock3 size={16} /><strong>{quiz.minutes}</strong> minutes</span><span><Target size={16} />{quiz.level}</span></div><div className="modal-note"><Sparkles size={16} /><span>Untimed review is available after you submit. Your progress saves automatically.</span></div><button className="button button-dark modal-start" onClick={onStart}>Start practice exam <ArrowRight size={16} /></button></div></section></div>
}

function MoreIcon() { return <span className="more-icon"><i /><i /><i /></span> }