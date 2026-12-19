import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowRight, Bell, CalendarDays, Check,
  CheckCheck, ChevronDown, CircleHelp, Flame, FolderKanban,
  Goal, LayoutDashboard, Menu, Plus, Search, Settings2, Sparkles,
  Target, TrendingUp, X, Zap, MoreHorizontal
} from 'lucide-react'
import { readState, writeState } from './lib/db'
import type { Habit, Task } from './types'

type Page = 'Dashboard' | 'My Day' | 'Calendar' | 'Tasks' | 'Habits' | 'Goals' | 'Projects' | 'Analytics'

const navigation: { label: Page; icon: typeof LayoutDashboard }[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'My Day', icon: Zap },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Tasks', icon: CheckCheck },
  { label: 'Habits', icon: Activity },
  { label: 'Goals', icon: Goal },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Analytics', icon: TrendingUp },
]

const initialTasks: Task[] = [
  { id: 't1', title: 'Revisar arquitectura de LifeOS', category: 'Desarrollo', time: '09:30', priority: 'Alta', done: true },
  { id: 't2', title: 'Completar módulo de autenticación', category: 'LifeOS', time: '11:00', priority: 'Alta', done: false },
  { id: 't3', title: 'Estudiar TypeScript avanzado', category: 'Aprendizaje', time: '14:30', priority: 'Media', done: false },
  { id: 't4', title: 'Organizar objetivos de la semana', category: 'Personal', time: '17:00', priority: 'Baja', done: false },
]

const initialHabits: Habit[] = [
  { id: 'h1', name: 'Entrenamiento', detail: '45 min · Fuerza', streak: 8, done: true },
  { id: 'h2', name: 'Lectura', detail: '20 páginas', streak: 12, done: false },
  { id: 'h3', name: 'Aprender algo nuevo', detail: '30 min · Desarrollo', streak: 5, done: false },
]

const dateLabel = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [habits, setHabits] = useState<Habit[]>(initialHabits)
  const [ready, setReady] = useState(false)
  const [storageAvailable, setStorageAvailable] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [addingTask, setAddingTask] = useState(false)
  const [newTask, setNewTask] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadState() {
      const [savedTasks, savedHabits] = await Promise.allSettled([
        readState<Task[]>('tasks', initialTasks),
        readState<Habit[]>('habits', initialHabits),
      ])

      if (cancelled) return

      const tasksLoaded = savedTasks.status === 'fulfilled'
      const habitsLoaded = savedHabits.status === 'fulfilled'

      setTasks(tasksLoaded ? savedTasks.value : initialTasks)
      setHabits(habitsLoaded ? savedHabits.value : initialHabits)
      setStorageAvailable(tasksLoaded && habitsLoaded)
      setReady(true)

      if (!tasksLoaded || !habitsLoaded) {
        const failures = [
          savedTasks.status === 'rejected' ? `tareas: ${String(savedTasks.reason)}` : null,
          savedHabits.status === 'rejected' ? `hábitos: ${String(savedHabits.reason)}` : null,
        ].filter(Boolean).join('; ')
        setStorageError(`No se pudieron cargar los datos locales (${failures}). Los cambios no se guardarán.`)
      }
    }

    void loadState()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!ready || !storageAvailable) return
    void writeState('tasks', tasks).catch(error => {
      setStorageAvailable(false)
      setStorageError(`No se pudieron guardar las tareas: ${String(error)}`)
    })
  }, [tasks, ready, storageAvailable])

  useEffect(() => {
    if (!ready || !storageAvailable) return
    void writeState('habits', habits).catch(error => {
      setStorageAvailable(false)
      setStorageError(`No se pudieron guardar los hábitos: ${String(error)}`)
    })
  }, [habits, ready, storageAvailable])

  const completed = tasks.filter(task => task.done).length
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0
  const filteredTasks = useMemo(
    () => tasks.filter(task => task.title.toLowerCase().includes(search.toLowerCase())),
    [tasks, search],
  )

  function toggleTask(id: string) {
    setTasks(current => current.map(task => task.id === id ? { ...task, done: !task.done } : task))
  }

  function toggleHabit(id: string) {
    setHabits(current => current.map(habit => habit.id === id ? { ...habit, done: !habit.done } : habit))
  }

  function addTask() {
    const title = newTask.trim()
    if (!title) return
    setTasks(current => [...current, {
      id: crypto.randomUUID(), title, category: 'Personal', time: 'Sin hora', priority: 'Media', done: false,
    }])
    setNewTask('')
    setAddingTask(false)
  }

  const greeting = new Date().getHours() < 12 ? 'Buenos días' : new Date().getHours() < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Zap size={19} fill="currentColor" /></div>
          <span>life<span className="brand-light">os</span></span>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Cerrar menú"><X size={18}/></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch">
          <div className="workspace-avatar">C</div>
          <div className="workspace-copy"><strong>Personal space</strong><small>Free workspace</small></div>
          <ChevronDown size={15} className="muted"/>
        </div>
        <div className="nav-label">MENU</div>
        <nav className="nav-list">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => { setPage(label); setMobileOpen(false) }}>
              <Icon size={17}/><span>{label}</span>{label === 'Tasks' && <span className="nav-count">{tasks.filter(t => !t.done).length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={16}/></div>
            <strong>Your potential, organized.</strong>
            <p>Small steps. Meaningful progress.</p>
            <div className="upgrade-line"><span/></div>
            <small>LifeOS · Personal edition</small>
          </div>
          <button className="nav-item"><Settings2 size={17}/><span>Settings</span></button>
          <button className="nav-item"><CircleHelp size={17}/><span>Help & support</span></button>
          <div className="profile-row">
            <div className="profile-avatar">C</div>
            <div className="profile-copy"><strong>Cristhian</strong><small>Personal account</small></div>
            <MoreHorizontal size={18} className="muted"/>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="scrim" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)}/>} 
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{page}</strong></div>
          <div className="top-actions">
            <label className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notificaciones"><Bell size={18}/><i/></button>
            <div className="top-avatar">C</div>
          </div>
          <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Abrir menú"><Menu size={20}/></button>
        </header>

        <div className="content">
          {storageError && <div className="empty-state storage-warning" role="alert">{storageError}</div>}
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot"/> YOUR PERSONAL OVERVIEW</div>
              <h1>{page === 'Dashboard' ? `${greeting}, Cristhian` : page}<span className="heading-period">.</span></h1>
              <p className="subtitle">{page === 'Dashboard' ? 'Aquí tienes tu progreso y lo que importa hoy.' : `Tu espacio de ${page.toLowerCase()} dentro de LifeOS.`}</p>
            </div>
            <div className="date-chip"><CalendarDays size={15}/><span>{dateLabel}</span></div>
          </section>

          {page === 'Dashboard' || page === 'My Day' || page === 'Tasks' ? (
            <>
              <section className="stats-grid">
                <div className="stat-card primary-stat">
                  <div className="stat-top"><span>DAILY PROGRESS</span><div className="stat-icon"><Target size={17}/></div></div>
                  <div className="stat-value">{progress}<small>%</small></div>
                  <div className="progress-track"><span style={{ width: `${progress}%` }}/></div>
                  <div className="stat-foot"><span>{completed} de {tasks.length} tareas completadas</span><span className="positive"><TrendingUp size={13}/> Hoy</span></div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>TASKS LEFT</span><div className="stat-icon blue"><CheckCheck size={17}/></div></div>
                  <div className="stat-value">{tasks.length - completed}<small className="stat-unit"> tareas</small></div>
                  <div className="stat-description">Pendientes para hoy</div>
                  <div className="stat-foot"><span className="muted">Mantén el enfoque</span><ArrowDownRight size={15} className="muted"/></div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>ACTIVE HABITS</span><div className="stat-icon orange"><Flame size={17}/></div></div>
                  <div className="stat-value">{habits.length}<small className="stat-unit"> hábitos</small></div>
                  <div className="stat-description">{habits.filter(h => h.done).length} completados hoy</div>
                  <div className="stat-foot"><span className="muted">La constancia cuenta</span><span className="streak">↗ En marcha</span></div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>FOCUS SCORE</span><div className="stat-icon violet"><Activity size={17}/></div></div>
                  <div className="stat-value">{Math.min(100, progress + habits.filter(h => h.done).length * 8)}<small>%</small></div>
                  <div className="stat-description">Índice orientativo diario</div>
                  <div className="stat-foot"><span className="muted">Construido con tus acciones</span><span className="positive">● Live</span></div>
                </div>
              </section>

              <section className="dashboard-grid">
                <div className="panel tasks-panel">
                  <div className="panel-heading">
                    <div><div className="panel-kicker">STAY ON TRACK</div><h2>Today's tasks <span className="count-pill">{tasks.filter(t => !t.done).length}</span></h2></div>
                    <button className="text-button" onClick={() => setPage('Tasks')}>Ver todas <ArrowRight size={14}/></button>
                  </div>
                  <div className="task-list">
                    {filteredTasks.map(task => (
                      <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}>
                        <button className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => toggleTask(task.id)} aria-label={task.done ? 'Marcar pendiente' : 'Completar tarea'}>{task.done && <Check size={13}/>}</button>
                        <div className="task-main"><strong>{task.title}</strong><span>{task.category}</span></div>
                        <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                        <span className="task-time">{task.time}</span>
                      </div>
                    ))}
                    {filteredTasks.length === 0 && <div className="empty-state">No hay tareas que coincidan con tu búsqueda.</div>}
                  </div>
                  {addingTask ? (
                    <form className="add-task-form" onSubmit={e => { e.preventDefault(); addTask() }}>
                      <input autoFocus value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="¿Qué necesitas hacer?" />
                      <button className="small-primary" type="submit">Añadir</button>
                      <button className="icon-button" type="button" onClick={() => setAddingTask(false)} aria-label="Cancelar"><X size={16}/></button>
                    </form>
                  ) : <button className="add-task-button" onClick={() => setAddingTask(true)}><Plus size={15}/> Añadir una tarea</button>}
                </div>

                <div className="panel habits-panel">
                  <div className="panel-heading">
                    <div><div className="panel-kicker">BUILD CONSISTENCY</div><h2>Daily habits</h2></div>
                    <button className="icon-button subtle-button" aria-label="Más opciones"><MoreHorizontal size={18}/></button>
                  </div>
                  <div className="habit-list">
                    {habits.map(habit => (
                      <button className={`habit-row ${habit.done ? 'habit-done' : ''}`} key={habit.id} onClick={() => toggleHabit(habit.id)}>
                        <span className={`habit-check ${habit.done ? 'checked' : ''}`}>{habit.done && <Check size={13}/>}</span>
                        <span className="habit-copy"><strong>{habit.name}</strong><small>{habit.detail}</small></span>
                        <span className="habit-streak"><Flame size={13}/>{habit.streak}d</span>
                      </button>
                    ))}
                  </div>
                  <button className="panel-link" onClick={() => setPage('Habits')}>Ver seguimiento de hábitos <ArrowRight size={14}/></button>
                </div>

                <div className="panel focus-panel">
                  <div className="panel-heading"><div><div className="panel-kicker">WEEKLY SNAPSHOT</div><h2>Focus overview</h2></div><span className="mini-tag">Esta semana</span></div>
                  <div className="chart-wrap">
                    <div className="chart-y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
                    <div className="chart">
                      <div className="chart-gridline one"/><div className="chart-gridline two"/><div className="chart-gridline three"/><div className="chart-gridline four"/>
                      {[42,68,54,82,62,91,progress || 12].map((height, i) => <div className="bar-column" key={i}><div className={`chart-bar ${i === 6 ? 'today-bar' : ''}`} style={{ height: `${height}%` }}/><small>{['L','M','X','J','V','S','D'][i]}</small></div>)}
                    </div>
                  </div>
                  <div className="chart-caption"><span><i className="legend-dot"/> Actividad completada</span><strong><TrendingUp size={14}/> Tu semana en progreso</strong></div>
                </div>

                <div className="panel goals-panel">
                  <div className="panel-heading"><div><div className="panel-kicker">KEEP MOVING FORWARD</div><h2>Active goals</h2></div><button className="text-button" onClick={() => setPage('Goals')}>Ver todas <ArrowRight size={14}/></button></div>
                  <div className="goal-item"><div className="goal-symbol"><Zap size={17}/></div><div className="goal-content"><div className="goal-title"><strong>Consolidar LifeOS</strong><span>65%</span></div><div className="goal-track"><span style={{width:'65%'}}/></div><small>Proyecto personal · 20 ene 2027</small></div></div>
                  <div className="goal-item"><div className="goal-symbol green"><Target size={17}/></div><div className="goal-content"><div className="goal-title"><strong>Mejorar mi condición física</strong><span>40%</span></div><div className="goal-track green-track"><span style={{width:'40%'}}/></div><small>Salud y bienestar · 15 feb 2027</small></div></div>
                  <button className="panel-link" onClick={() => setPage('Goals')}>Explorar objetivos <ArrowRight size={14}/></button>
                </div>
              </section>
            </>
          ) : (
            <section className="module-placeholder">
              <div className="placeholder-icon">{page === 'Calendar' ? <CalendarDays/> : page === 'Habits' ? <Activity/> : page === 'Goals' ? <Goal/> : page === 'Projects' ? <FolderKanban/> : <TrendingUp/>}</div>
              <div className="panel-kicker">LIFEOS MODULE</div>
              <h2>{page} is coming together.</h2>
              <p>La sección está contemplada en la arquitectura. La construiremos después de consolidar el núcleo del Dashboard.</p>
              <button className="small-primary" onClick={() => setPage('Dashboard')}>Volver al Dashboard <ArrowRight size={14}/></button>
            </section>
          )}

          <footer className="footer"><span>© 2026 LifeOS</span><span><span className="footer-dot"/> Local-first · Tus datos permanecen en este dispositivo</span><span>Built for intentional living <Sparkles size={12}/></span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
