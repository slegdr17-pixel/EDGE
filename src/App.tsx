import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  Activity, ArrowUpRight, BarChart3, BookOpen, Brain, CalendarDays, Check,
  ChevronDown, ChevronRight, Command, Download, FileText, Gauge, Layers3,
  LayoutDashboard, LineChart, Menu, MoreHorizontal, Plus, Search,
  ShieldCheck, SlidersHorizontal, Sparkles, Target, Trash2, TrendingUp,
  Wallet, X
} from 'lucide-react'

type Trade = {
  id: string
  date: string
  instrument: string
  direction: 'Long' | 'Short'
  strategy: string
  session: string
  pnl: number
  risk: number
  before: string
  after: string
  setup: string
  followedPlan: boolean
  notes: string
}
type Review = { date: string; plan: string; reflection: string; focus: string }
// EDGE V1 — local-first trading performance and behavioural intelligence workspace. Build checks are automated; release target is Cloudflare Pages.
type Page = 'Overview' | 'Trade Journal' | 'Analytics' | 'Strategy Lab' | 'Backtesting Lab' | 'Execution Review' | 'Risk Command' | 'Psychology' | 'Discretion' | 'EDGE Intelligence' | 'Daily Review'

const nav: { label: Page; icon: typeof LayoutDashboard; group: string }[] = [
  { label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { label: 'Trade Journal', icon: BookOpen, group: 'Workspace' },
  { label: 'Analytics', icon: BarChart3, group: 'Workspace' },
  { label: 'Strategy Lab', icon: Target, group: 'Research' },
  { label: 'Backtesting Lab', icon: LineChart, group: 'Research' },
  { label: 'Execution Review', icon: Activity, group: 'Improve' },
  { label: 'Risk Command', icon: ShieldCheck, group: 'Improve' },
  { label: 'Psychology', icon: Brain, group: 'Improve' },
  { label: 'Discretion', icon: SlidersHorizontal, group: 'Improve' },
  { label: 'EDGE Intelligence', icon: Sparkles, group: 'Improve' },
  { label: 'Daily Review', icon: CalendarDays, group: 'Improve' },
]

const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n)
const today = () => new Date().toISOString().slice(0, 10)
const seedReviews: Review[] = []

function App() {
  const [intro, setIntro] = useState(true)
  const [page, setPage] = useState<Page>('Overview')
  const [trades, setTrades] = useState<Trade[]>(() => {
    try { return JSON.parse(localStorage.getItem('edge-trades-v1') || '[]') as Trade[] } catch { return [] }
  })
  const [reviews, setReviews] = useState<Review[]>(() => {
    try { return JSON.parse(localStorage.getItem('edge-reviews-v1') || '[]') as Review[] } catch { return seedReviews }
  })
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Trade | null>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState('All time')
  const [toast, setToast] = useState('')
  const [background, setBackground] = useState(() => localStorage.getItem('edge-background-v1') || 'obsidian')
  const [backgroundPanel, setBackgroundPanel] = useState(false)
  const backgroundPresets = [
    { id: 'obsidian', label: 'Obsidian', value: 'radial-gradient(ellipse at 80% 0%, #191014 0%, transparent 42%), #050506' },
    { id: 'noir', label: 'Noir', value: 'linear-gradient(135deg,#090b10,#11151b 55%,#09090b)' },
    { id: 'graphite', label: 'Graphite', value: 'radial-gradient(ellipse at 15% 10%,#202126 0%,transparent 48%),#09090b' },
    { id: 'wine', label: 'After hours', value: 'radial-gradient(ellipse at 75% 5%,#301319 0%,transparent 50%),#080607' },
  ]
  const applyBackground = (id: string, value?: string) => {
    setBackground(id); localStorage.setItem('edge-background-v1', id)
    document.documentElement.style.setProperty('--wallpaper', value || backgroundPresets.find(p => p.id === id)?.value || backgroundPresets[0].value)
  }
  useEffect(() => { const custom=localStorage.getItem('edge-background-image-v1'); if(background==='custom' && custom) document.documentElement.style.setProperty('--wallpaper',`linear-gradient(#05050699,#050506bb),url("${custom}") center/cover fixed`); else applyBackground(background) }, [])

  useEffect(() => { const timer = window.setTimeout(() => setIntro(false), 2800); return () => window.clearTimeout(timer) }, [])
  useEffect(() => { localStorage.setItem('edge-trades-v1', JSON.stringify(trades)) }, [trades])
  useEffect(() => { localStorage.setItem('edge-reviews-v1', JSON.stringify(reviews)) }, [reviews])

  const filtered = useMemo(() => {
    const cutoff = period === '30 days' ? new Date(Date.now() - 30 * 86400000) : period === '7 days' ? new Date(Date.now() - 7 * 86400000) : null
    return trades.filter(t => (!cutoff || new Date(t.date) >= cutoff) && (t.instrument.toLowerCase().includes(query.toLowerCase()) || t.strategy.toLowerCase().includes(query.toLowerCase())))
  }, [trades, period, query])
  const stats = useMemo(() => {
    const pnl = filtered.reduce((s, t) => s + t.pnl, 0)
    const wins = filtered.filter(t => t.pnl > 0)
    const losses = filtered.filter(t => t.pnl < 0)
    const risked = filtered.reduce((s, t) => s + t.risk, 0)
    const rs = filtered.filter(t => t.risk > 0).map(t => t.pnl / t.risk)
    const grossWin = wins.reduce((s, t) => s + t.pnl, 0)
    const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0))
    return { pnl, count: filtered.length, winRate: filtered.length ? wins.length / filtered.length * 100 : 0, avgR: rs.length ? rs.reduce((s, r) => s + r, 0) / rs.length : 0, expectancy: filtered.length ? pnl / filtered.length : 0, profitFactor: grossLoss ? grossWin / grossLoss : grossWin ? Infinity : 0, risked }
  }, [filtered])
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const saveTrade = (trade: Trade) => {
    setTrades(old => editing ? old.map(t => t.id === trade.id ? trade : t) : [trade, ...old])
    setModal(false); setEditing(null); notify(editing ? 'Trade updated' : 'Trade added to journal')
  }
  const removeTrade = (id: string) => { setTrades(old => old.filter(t => t.id !== id)); notify('Trade removed') }
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ trades, reviews }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'edge-journal-export.json'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <>
      {intro && <div className="intro-screen" role="status" aria-label="Welcome to EDGE">
        <div className="intro-grain" />
        <div className="intro-content">
          <div className="intro-mark">E<span>.</span></div>
          <div className="intro-rule" />
          <p className="intro-kicker">TRADING PERFORMANCE INTELLIGENCE</p>
          <h1>WELCOME TO <span>EDGE</span></h1>
          <p className="intro-tagline">Find your edge. <em>Forge</em> your edge.</p>
          <div className="intro-loader"><i /></div>
        </div>
        <span className="intro-index">EST. ON DISCIPLINE — BUILT ON DATA</span>
      </div>}
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup"><div className="brand-mark">E<span>.</span></div><div><div className="brand-name">EDGE</div><div className="brand-caption">TRADING INTELLIGENCE</div></div><button className="icon-btn close-nav" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={17}/></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">P</div><div className="workspace-meta"><strong>Personal workspace</strong><span>Local environment</span></div><ChevronDown size={15}/></div>
        <nav className="main-nav">
          {(['Workspace', 'Research', 'Improve'] as const).map(group => <div className="nav-group" key={group}><div className="nav-label">{group}</div>{nav.filter(item => item.group === group).map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${page === item.label ? 'active' : ''}`} onClick={() => { setPage(item.label); setMobileNav(false) }}><Icon size={17}/><span>{item.label}</span>{item.label === 'Backtesting Lab' && <span className="nav-soon">LAB</span>}</button> })}</div>)}
        </nav>
        <div className="sidebar-bottom"><div className="local-note"><span className="status-dot"/><span>Local storage active</span></div><button className="nav-item" onClick={exportData}><Download size={17}/><span>Export journal data</span></button><div className="profile-row"><div className="profile-avatar">S</div><div className="profile-meta"><strong>Trader workspace</strong><span>Personal edition</span></div><MoreHorizontal size={18}/></div></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}
      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={19}/></button><div className="breadcrumb">EDGE <ChevronRight size={13}/> <span>{page}</span></div></div><div className="topbar-actions"><button className="icon-btn background-trigger" onClick={() => setBackgroundPanel(v => !v)} title="Customize workspace background" aria-label="Customize background"><SlidersHorizontal size={16}/></button><div className="privacy-pill"><span className="status-dot"/> PRIVATE WORKSPACE</div><button className="icon-btn" onClick={exportData} aria-label="Export data"><Download size={17}/></button><button className="avatar-small" title="Personal workspace">S</button></div></header>
        {backgroundPanel && <div className="background-popover">
          <div className="background-popover-head"><div><strong>Workspace mood</strong><span>Make the desk yours</span></div><button className="icon-btn" onClick={() => setBackgroundPanel(false)} aria-label="Close background settings"><X size={15}/></button></div>
          <div className="wallpaper-grid">{backgroundPresets.map(p => <button key={p.id} className={`wallpaper-swatch ${background === p.id ? 'selected' : ''}`} style={{background:p.value}} onClick={() => applyBackground(p.id)}><span>{p.label}</span></button>)}</div>
          <label className="wallpaper-upload">＋ Upload your own image<input type="file" accept="image/*" onChange={e => { const file=e.target.files?.[0]; if(file){const reader=new FileReader();reader.onload=()=>{const value=String(reader.result);localStorage.setItem('edge-background-image-v1',value);setBackground('custom');localStorage.setItem('edge-background-v1','custom');document.documentElement.style.setProperty('--wallpaper',`linear-gradient(#05050699,#050506bb),url("${value}") center/cover fixed`)};reader.readAsDataURL(file)} }} /></label>
          <p>Backgrounds are saved on this device. Use a subtle image for clear chart and P&amp;L contrast.</p>
        </div>}
        <div className="page-content">
          {page === 'Overview' && <Overview trades={filtered} stats={stats} period={period} setPeriod={setPeriod} onAdd={() => { setEditing(null); setModal(true) }} onNavigate={setPage}/>}
          {page === 'Trade Journal' && <Journal trades={filtered} query={query} setQuery={setQuery} onAdd={() => { setEditing(null); setModal(true) }} onEdit={t => { setEditing(t); setModal(true) }} onDelete={removeTrade}/>}
          {page === 'Analytics' && <Analytics trades={filtered} stats={stats}/>}
          {page === 'Strategy Lab' && <StrategyLab trades={trades}/>}
          {page === 'Backtesting Lab' && <Backtesting/>}
          {page === 'Execution Review' && <Execution trades={trades}/>}
          {page === 'Risk Command' && <Risk trades={trades}/>}
          {page === 'Psychology' && <Psychology trades={trades}/>}
          {page === 'Discretion' && <Discretion trades={trades}/>}
          {page === 'EDGE Intelligence' && <Intelligence trades={trades}/>}
          {page === 'Daily Review' && <DailyReview reviews={reviews} setReviews={setReviews}/>}
        </div>
        <footer className="footer"><span>EDGE <span className="footer-dot">/</span> TRADING PERFORMANCE INTELLIGENCE</span><span>BUILD 0.1.0 <span className="footer-dot">·</span> YOUR DATA STAYS ON THIS DEVICE</span></footer>
      </main>
      {modal && <TradeModal initial={editing} onClose={() => { setModal(false); setEditing(null) }} onSave={saveTrade}/>}
      {toast && <div className="toast"><Check size={15}/>{toast}</div>}
    </div>
    </>
  )
}

function PageHeading({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>
}
function StatCard({ label, value, change, icon: Icon, tone = 'neutral', foot }: { label: string; value: string; change?: string; icon: typeof TrendingUp; tone?: string; foot: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={16}/></span></div><div className="stat-value">{value}</div><div className="stat-foot"><span className={`stat-change ${tone}`}>{change}</span><span>{foot}</span></div></div>
}
function Overview({ trades, stats, period, setPeriod, onAdd, onNavigate }: { trades: Trade[]; stats: ReturnType<typeof useStats>; period: string; setPeriod: (v: string) => void; onAdd: () => void; onNavigate: (p: Page) => void }) {
  const recent = trades.slice(0, 5)
  const chart = trades.slice().reverse().reduce<number[]>((arr, t) => [...arr, (arr[arr.length - 1] || 0) + t.pnl], [])
  return <>
    <PageHeading eyebrow="EDGE / PERFORMANCE DESK" title="Command Center" desc="Performance is the proof. Every number comes from your journal." action={<button className="button-primary" onClick={onAdd}><Plus size={16}/> Log a trade</button>}/>
    <div className="overview-toolbar"><div className="live-label"><span className="status-dot"/> JOURNAL CONNECTED</div><div className="select-wrap"><CalendarDays size={14}/><select value={period} onChange={e => setPeriod(e.target.value)}><option>All time</option><option>30 days</option><option>7 days</option></select><ChevronDown size={13}/></div></div>
    <div className="stats-grid performance-stats">
      <StatCard label="Net P&L" value={money(stats.pnl)} change={stats.count ? (stats.pnl >= 0 ? 'Positive' : 'Negative') : '—'} tone={stats.pnl >= 0 ? 'positive' : 'negative'} icon={Wallet} foot="Recorded trades"/>
      <StatCard label="Win rate" value={stats.count ? `${stats.winRate.toFixed(1)}%` : '—'} change={stats.count ? `${trades.filter(t => t.pnl > 0).length} winners` : '—'} icon={Target} tone="neutral" foot={`${stats.count} total trades`}/>
      <StatCard label="Average R" value={stats.count ? `${stats.avgR >= 0 ? '+' : ''}${stats.avgR.toFixed(2)}R` : '—'} change={stats.count ? 'Risk-normalised' : '—'} icon={Gauge} tone="neutral" foot="Per recorded trade"/>
      <StatCard label="Expectancy" value={stats.count ? money(stats.expectancy) : '—'} change={stats.count ? 'Per trade' : '—'} icon={Activity} tone="neutral" foot="Average net outcome"/>
    </div>
    <div className="content-grid overview-grid">
      <section className="panel performance-panel"><div className="panel-header"><div><div className="panel-title">Your equity curve</div><div className="panel-subtitle">Realised P&amp;L · cumulative performance</div></div><span className="panel-tag">ACTUAL DATA</span></div>
        {chart.length > 1 ? <EquityChart values={chart}/> : <EmptyChart onAction={onAdd}/>}
        <div className="chart-legend"><span><i className="legend-line"/> Cumulative P&L</span><span>{trades.length} recorded {trades.length === 1 ? 'trade' : 'trades'}</span></div>
      </section>
      <section className="panel focus-panel"><div className="panel-header"><div><div className="panel-title">Performance focus</div><div className="panel-subtitle">Your next review priorities</div></div><Sparkles size={17} className="muted-icon"/></div>
        {trades.length ? <div className="focus-list"><FocusItem number="01" title="Review your execution" text="Compare planned entries and exits with what actually happened." onClick={() => onNavigate('Execution Review')}/><FocusItem number="02" title="Check your behaviour" text="Look for emotional patterns around wins, losses and missed trades." onClick={() => onNavigate('Psychology')}/><FocusItem number="03" title="Validate your setup" text="Compare strategy outcomes before changing your playbook." onClick={() => onNavigate('Strategy Lab')}/></div> : <div className="focus-empty"><div className="empty-symbol"><Command size={21}/></div><strong>Your edge starts with evidence.</strong><p>Log your first trade to unlock performance reviews and behavioural insights.</p><button className="text-button" onClick={onAdd}>Add first trade <ArrowUpRight size={14}/></button></div>}
      </section>
    </div>
    <section className="panel recent-panel"><div className="panel-header"><div><div className="panel-title">Recent activity</div><div className="panel-subtitle">Latest trades added to your journal</div></div><button className="text-button" onClick={() => onNavigate('Trade Journal')}>View journal <ArrowUpRight size={14}/></button></div>
      {recent.length ? <TradeTable trades={recent} compact/> : <div className="table-empty">No trades recorded yet. Your activity will appear here.</div>}
    </section>
  </>
}
type Stats = { pnl: number; count: number; winRate: number; avgR: number; expectancy: number; profitFactor: number; risked: number }
function useStats(trades: Trade[]): Stats {
  const pnl = trades.reduce((s, t) => s + t.pnl, 0); const wins = trades.filter(t => t.pnl > 0); const losses = trades.filter(t => t.pnl < 0); const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0)); const grossWin = wins.reduce((s, t) => s + t.pnl, 0)
  const rs = trades.filter(t => t.risk > 0).map(t => t.pnl / t.risk)
  return { pnl, count: trades.length, winRate: trades.length ? wins.length / trades.length * 100 : 0, avgR: rs.length ? rs.reduce((s, r) => s + r, 0) / rs.length : 0, expectancy: trades.length ? pnl / trades.length : 0, profitFactor: grossLoss ? grossWin / grossLoss : grossWin ? Infinity : 0, risked: trades.reduce((s, t) => s + t.risk, 0) }
}
function EquityChart({ values }: { values: number[] }) {
  const min = Math.min(0, ...values); const max = Math.max(1, ...values); const points = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${92 - ((v - min) / Math.max(1, max - min)) * 78}`).join(' ')
  return <div className="equity-chart"><div className="chart-y"><span>{money(max)}</span><span>{money((max + min) / 2)}</span><span>{money(min)}</span></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Cumulative realised profit and loss chart"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#d94b55" stopOpacity=".23"/><stop offset="100%" stopColor="#d94b55" stopOpacity="0"/></linearGradient></defs><path d={`M ${points.split(' ').join(' L ')} L 100 100 L 0 100 Z`} fill="url(#area)"/><polyline points={points} fill="none" stroke="#d94b55" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/></svg><div className="chart-x"><span>First trade</span><span>Latest trade</span></div></div>
}
function EmptyChart({ onAction }: { onAction: () => void }) {
  return <div className="empty-chart"><div className="chart-placeholder"><span/><span/><span/><span/><span/><span/><span/><span/><span/></div><div className="empty-chart-copy"><strong>Waiting for your first data point</strong><span>Record trades to build your actual equity curve.</span><button className="text-button" onClick={onAction}>Log a trade <ArrowUpRight size={14}/></button></div></div>
}
function FocusItem({ number, title, text, onClick }: { number: string; title: string; text: string; onClick: () => void }) {
  return <button className="focus-item" onClick={onClick}><span className="focus-number">{number}</span><span className="focus-copy"><strong>{title}</strong><span>{text}</span></span><ChevronRight size={16}/></button>
}
function TradeTable({ trades, compact = false, onEdit, onDelete }: { trades: Trade[]; compact?: boolean; onEdit?: (t: Trade) => void; onDelete?: (id: string) => void }) {
  return <div className="table-scroll"><table className="trade-table"><thead><tr><th>DATE</th><th>INSTRUMENT</th><th>DIRECTION</th><th>STRATEGY</th><th>NET P&L</th><th>R MULTIPLE</th>{!compact && <th>PLAN</th>}{!compact && <th></th>}</tr></thead><tbody>{trades.map(t => <tr key={t.id}><td className="mono">{t.date}</td><td><strong>{t.instrument}</strong><span className="cell-sub">{t.session || 'Session not set'}</span></td><td><span className={`direction ${t.direction.toLowerCase()}`}>{t.direction}</span></td><td>{t.strategy || '—'}</td><td className={t.pnl > 0 ? 'positive-text' : t.pnl < 0 ? 'negative-text' : ''}>{money(t.pnl)}</td><td className="mono">{t.risk > 0 ? `${(t.pnl / t.risk) >= 0 ? '+' : ''}${(t.pnl / t.risk).toFixed(2)}R` : '—'}</td>{!compact && <td><span className={t.followedPlan ? 'plan-yes' : 'plan-no'}>{t.followedPlan ? 'Followed' : 'Deviated'}</span></td>}{!compact && <td><div className="row-actions"><button className="icon-btn tiny" onClick={() => onEdit?.(t)} title="Edit trade"><SlidersHorizontal size={14}/></button><button className="icon-btn tiny danger-hover" onClick={() => onDelete?.(t.id)} title="Delete trade"><Trash2 size={14}/></button></div></td>}</tr>)}</tbody></table></div>
}
function Journal({ trades, query, setQuery, onAdd, onEdit, onDelete }: { trades: Trade[]; query: string; setQuery: (v: string) => void; onAdd: () => void; onEdit: (t: Trade) => void; onDelete: (id: string) => void }) {
  return <><PageHeading eyebrow="WORKSPACE / 02" title="Trade Journal" desc="Every trade. Every decision. One source of truth." action={<button className="button-primary" onClick={onAdd}><Plus size={16}/> New trade</button>}/><section className="panel journal-panel"><div className="journal-toolbar"><div className="search-box"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search instrument or strategy..."/></div><div className="journal-count">{trades.length} RECORDS</div></div>{trades.length ? <TradeTable trades={trades} onEdit={onEdit} onDelete={onDelete}/> : <div className="large-empty"><div className="empty-symbol"><BookOpen size={22}/></div><h3>Your journal is clear.</h3><p>Add a trade manually to start building your trading history and performance record.</p><button className="button-primary" onClick={onAdd}><Plus size={16}/> Add your first trade</button></div>}</section></>
}
function Analytics({ trades, stats }: { trades: Trade[]; stats: Stats }) {
  const strategies = [...new Set(trades.map(t => t.strategy).filter(Boolean))]
  return <><PageHeading eyebrow="WORKSPACE / 03" title="Analytics" desc="Measure outcomes. Understand the variables behind them."/><div className="stats-grid analytics-stats"><StatCard label="Profit factor" value={stats.count ? (Number.isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : '∞') : '—'} icon={TrendingUp} foot="Gross profit / gross loss"/><StatCard label="Average R" value={stats.count ? `${stats.avgR.toFixed(2)}R` : '—'} icon={Gauge} foot="Risk-normalised outcome"/><StatCard label="Expectancy" value={stats.count ? money(stats.expectancy) : '—'} icon={Activity} foot="Average P&L per trade"/><StatCard label="Total trades" value={String(stats.count)} icon={Layers3} foot="Included in this analysis"/></div><div className="content-grid"><section className="panel"><div className="panel-header"><div><div className="panel-title">Strategy performance</div><div className="panel-subtitle">Actual results grouped by your strategy labels</div></div></div>{strategies.length ? strategies.map(s => { const group = trades.filter(t => t.strategy === s); const total = group.reduce((a,t) => a+t.pnl,0); return <div className="breakdown-row" key={s}><div><strong>{s}</strong><span>{group.length} trades · {(group.filter(t=>t.pnl>0).length/group.length*100).toFixed(0)}% win rate</span></div><strong className={total>=0?'positive-text':'negative-text'}>{money(total)}</strong></div> }) : <div className="inline-empty">Add strategy names to your trades to compare performance here.</div>}</section><section className="panel"><div className="panel-header"><div><div className="panel-title">Session breakdown</div><div className="panel-subtitle">Where your trades are happening</div></div></div>{['Asia','London','New York','Other'].map(s => { const group = trades.filter(t => (t.session || 'Other') === s); const total = group.reduce((a,t)=>a+t.pnl,0); return <div className="breakdown-row" key={s}><div><strong>{s}</strong><span>{group.length} trades</span></div><strong className={total>=0?'positive-text':'negative-text'}>{group.length ? money(total) : '—'}</strong></div> })}</section></div></>
}
function StrategyLab({ trades }: { trades: Trade[] }) {
  const grouped = [...new Set(trades.map(t => t.strategy).filter(Boolean))]
  return <><PageHeading eyebrow="RESEARCH / 04" title="Strategy Lab" desc="Turn your playbook into measurable, reviewable hypotheses."/><div className="content-grid"><section className="panel"><div className="panel-header"><div><div className="panel-title">Your strategy library</div><div className="panel-subtitle">Strategies discovered from your journal tags</div></div><Target size={17} className="muted-icon"/></div>{grouped.length ? grouped.map(s => { const ts=trades.filter(t=>t.strategy===s); return <div className="strategy-card" key={s}><div className="strategy-icon"><Target size={17}/></div><div className="strategy-info"><strong>{s}</strong><span>{ts.length} logged trades · {money(ts.reduce((a,t)=>a+t.pnl,0))} net</span></div><span className="strategy-status">TRACKING</span></div> }) : <div className="inline-empty">No strategy labels yet. Add a strategy name when logging a trade and it will appear here.</div>}</section><section className="panel"><div className="panel-title">Playbook principles</div><div className="principle-list"><div><Check size={15}/> Define setup conditions before entry</div><div><Check size={15}/> Record invalidation and exit logic</div><div><Check size={15}/> Separate setup quality from trade outcome</div><div><Check size={15}/> Review a meaningful sample before changing rules</div></div></section></div></>
}
function Backtesting() {
  return <><PageHeading eyebrow="RESEARCH / 05" title="Backtesting Lab" desc="Validate a repeatable edge before putting capital at risk." action={<span className="status-chip planned">IN DEVELOPMENT</span>}/><div className="backtest-hero"><div className="backtest-orb"><LineChart size={30}/></div><div className="eyebrow">NEXT RESEARCH MODULE</div><h2>Test the idea.<br/><em>Not your conviction.</em></h2><p>The backtesting engine is planned as a real research environment—not a simulated chart with invented results.</p><div className="backtest-features"><span><Check size={14}/> Historical candle replay</span><span><Check size={14}/> Rule-based strategy tests</span><span><Check size={14}/> Fees and slippage modelling</span><span><Check size={14}/> Session and market comparison</span><span><Check size={14}/> Backtest vs live review</span></div><div className="planned-note">This module is not operational yet. Historical data, execution simulation and validation must be integrated before results are displayed.</div></div></>
}
function Execution({ trades }: { trades: Trade[] }) {
  const followed = trades.filter(t=>t.followedPlan).length; const deviated = trades.length-followed
  return <><PageHeading eyebrow="IMPROVE / 06" title="Execution Review" desc="Separate the quality of your decisions from the outcome of a trade."/><div className="stats-grid"><StatCard label="Plan adherence" value={trades.length?`${(followed/trades.length*100).toFixed(1)}%`:'—'} icon={Check} foot={`${followed} followed plan`}/><StatCard label="Plan deviations" value={String(deviated)} icon={Activity} foot="Trades marked as deviated"/><StatCard label="Trades reviewed" value={String(trades.length)} icon={BookOpen} foot="Based on journal records"/></div><section className="panel"><div className="panel-header"><div><div className="panel-title">Execution ledger</div><div className="panel-subtitle">Your recorded plan adherence by trade</div></div></div>{trades.length ? trades.map(t=><div className="breakdown-row" key={t.id}><div><strong>{t.instrument} · {t.direction}</strong><span>{t.date} · {t.strategy||'No strategy tagged'}</span></div><span className={t.followedPlan?'plan-yes':'plan-no'}>{t.followedPlan?'Followed plan':'Deviated'}</span></div>) : <div className="inline-empty">Log trades and record whether you followed your plan to review execution quality.</div>}</section></>
}
function Risk({ trades }: { trades: Trade[] }) {
  const totalRisk=trades.reduce((a,t)=>a+t.risk,0); const maxRisk=trades.reduce((m,t)=>Math.max(m,t.risk),0)
  return <><PageHeading eyebrow="IMPROVE / 07" title="Risk Command" desc="Keep risk visible. Protect the ability to trade another day."/><div className="stats-grid"><StatCard label="Total planned risk" value={money(totalRisk)} icon={ShieldCheck} foot="Sum of recorded risk amounts"/><StatCard label="Largest risk amount" value={money(maxRisk)} icon={Wallet} foot="Single recorded trade"/><StatCard label="Trades with risk data" value={String(trades.filter(t=>t.risk>0).length)} icon={Activity} foot="Risk amount entered"/></div><section className="panel risk-note"><div className="risk-icon"><ShieldCheck size={21}/></div><div><strong>Risk data is only as good as the inputs.</strong><p>EDGE currently calculates risk-normalised R from the risk amount you enter. Account-level drawdown limits, funded-account rules and live broker risk monitoring are future integrations—not active protections in this version.</p></div></section></>
}
function Psychology({ trades }: { trades: Trade[] }) {
  const emotions = ['Calm','Confident','Hesitant','Fearful','FOMO','Frustrated','Revenge','Overconfident']
  const counts = emotions.map(e=>({name:e,count:trades.filter(t=>t.before===e||t.after===e).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count)
  return <><PageHeading eyebrow="IMPROVE / 08" title="Psychology Engine" desc="Understand the state of mind behind each execution."/><div className="content-grid"><section className="panel"><div className="panel-header"><div><div className="panel-title">Emotional patterns</div><div className="panel-subtitle">Frequency across your recorded pre- and post-trade states</div></div><Brain size={17} className="muted-icon"/></div>{counts.length?counts.map(e=><div className="emotion-row" key={e.name}><span>{e.name}</span><div className="emotion-track"><i style={{width:`${e.count/Math.max(...counts.map(x=>x.count))*100}%`}}/></div><strong>{e.count}</strong></div>):<div className="inline-empty">No emotional patterns recorded yet. Capture your state before and after each trade to build a behavioural picture.</div>}</section><section className="panel"><div className="panel-title">Signals to monitor</div><div className="signal-list"><span>FOMO after a missed move</span><span>Revenge after a loss</span><span>Hesitation at valid setups</span><span>Overconfidence after wins</span><span>Fatigue late in a session</span></div><div className="planned-note">EDGE reports patterns from your own entries. It does not diagnose mental-health conditions.</div></section></div></>
}
function Discretion({ trades }: { trades: Trade[] }) {
  const valid = trades.filter(t=>t.setup==='High').length; const plan = trades.filter(t=>t.followedPlan).length
  return <><PageHeading eyebrow="IMPROVE / 09" title="Discretion Engine" desc="Make the reasoning behind subjective decisions visible and reviewable."/><div className="stats-grid"><StatCard label="High-conviction setups" value={String(valid)} icon={Target} foot="Self-rated setup quality"/><StatCard label="Plan-aligned decisions" value={String(plan)} icon={Check} foot="Self-reported adherence"/><StatCard label="Reasoning captured" value={String(trades.filter(t=>t.notes.trim()).length)} icon={FileText} foot="Trades with decision notes"/></div><section className="panel"><div className="panel-header"><div><div className="panel-title">Decision journal</div><div className="panel-subtitle">Reasoning captured alongside each trade</div></div></div>{trades.filter(t=>t.notes.trim()).length?trades.filter(t=>t.notes.trim()).map(t=><div className="decision-row" key={t.id}><div className="decision-meta"><strong>{t.instrument} · {t.direction}</strong><span>{t.date} · {t.setup||'Setup quality not rated'}</span></div><p>{t.notes}</p><span className={t.followedPlan?'plan-yes':'plan-no'}>{t.followedPlan?'Plan followed':'Plan deviated'}</span></div>):<div className="inline-empty">Your decision reasoning will appear here. Use the trade form's notes field to record context, confluences, invalidation and why you entered or exited.</div>}</section></>
}
function Intelligence({ trades }: { trades: Trade[] }) {
  const n=trades.length; const planRate=n?trades.filter(t=>t.followedPlan).length/n*100:0; const avgR=useStats(trades).avgR
  return <><PageHeading eyebrow="IMPROVE / 10" title="EDGE Intelligence" desc="A future intelligence layer built on your actual trading history." action={<span className="status-chip planned">AI LAYER PLANNED</span>}/><div className="intelligence-panel"><div className="intelligence-mark"><Sparkles size={24}/></div><div className="eyebrow">PERSONAL PERFORMANCE INTELLIGENCE</div><h2>Evidence before advice.</h2><p>EDGE Intelligence will analyse your journal, strategy results, execution and behavioural patterns to surface reviewable insights—not generic trading signals.</p><div className="intel-metrics"><div><span>TRADES AVAILABLE</span><strong>{n}</strong></div><div><span>AVG. R MULTIPLE</span><strong>{n?avgR.toFixed(2)+'R':'—'}</strong></div><div><span>PLAN ADHERENCE</span><strong>{n?planRate.toFixed(0)+'%':'—'}</strong></div></div><div className="planned-note">AI analysis is not connected in this build. These are source-data counts only; no AI-generated conclusions are being claimed.</div></div></>
}
function DailyReview({ reviews, setReviews }: { reviews: Review[]; setReviews: (v: Review[] | ((old: Review[])=>Review[]))=>void }) {
  const [plan,setPlan]=useState(''); const [reflection,setReflection]=useState(''); const [focus,setFocus]=useState('')
  const existing=reviews.find(r=>r.date===today())
  useEffect(()=>{setPlan(existing?.plan||'');setReflection(existing?.reflection||'');setFocus(existing?.focus||'')},[existing?.date])
  const save=()=>{const entry={date:today(),plan,reflection,focus};setReviews(old=>[entry,...old.filter(r=>r.date!==today())].sort((a,b)=>b.date.localeCompare(a.date)));setPlan(entry.plan);setReflection(entry.reflection);setFocus(entry.focus)}
  return <><PageHeading eyebrow="IMPROVE / 11" title="Daily Review" desc="Close the loop between your plan, your execution and what you learned."/><div className="review-layout"><section className="panel review-form"><div className="panel-header"><div><div className="panel-title">Today's review</div><div className="panel-subtitle">{today()} · {existing?'Saved review':'Not saved yet'}</div></div><span className="panel-tag">PRIVATE</span></div><label>PRE-MARKET PLAN<textarea value={plan} onChange={e=>setPlan(e.target.value)} placeholder="What is your market context? What conditions must be present before you take a trade?"/></label><label>POST-MARKET REFLECTION<textarea value={reflection} onChange={e=>setReflection(e.target.value)} placeholder="What did you execute well? What decisions need review?"/></label><label>ONE THING TO IMPROVE<textarea className="short-textarea" value={focus} onChange={e=>setFocus(e.target.value)} placeholder="The single behaviour or process to focus on next session..."/></label><button className="button-primary" onClick={save}><Check size={15}/> Save daily review</button></section><section className="panel review-history"><div className="panel-title">Review history</div><div className="panel-subtitle">Your saved daily reflections</div>{reviews.length?reviews.map(r=><div className="history-item" key={r.date}><strong>{r.date}</strong><span>{r.focus||r.reflection||r.plan||'Review saved'}</span></div>):<div className="inline-empty">Your saved reviews will appear here.</div>}</section></div></>
}
function TradeModal({ initial, onClose, onSave }: { initial: Trade|null; onClose:()=>void; onSave:(t:Trade)=>void }) {
  const [date,setDate]=useState(initial?.date||today()); const [instrument,setInstrument]=useState(initial?.instrument||''); const [direction,setDirection]=useState<'Long'|'Short'>(initial?.direction||'Long'); const [strategy,setStrategy]=useState(initial?.strategy||''); const [session,setSession]=useState(initial?.session||'New York'); const [pnl,setPnl]=useState(initial?String(initial.pnl):''); const [risk,setRisk]=useState(initial?String(initial.risk):''); const [before,setBefore]=useState(initial?.before||'Calm'); const [after,setAfter]=useState(initial?.after||'Calm'); const [setup,setSetup]=useState(initial?.setup||'Medium'); const [followedPlan,setFollowedPlan]=useState(initial?.followedPlan??true); const [notes,setNotes]=useState(initial?.notes||'')
  const submit=(e:FormEvent)=>{e.preventDefault();if(!instrument.trim()||pnl===''||!Number.isFinite(Number(pnl)))return;onSave({id:initial?.id||crypto.randomUUID(),date,instrument:instrument.trim().toUpperCase(),direction,strategy:strategy.trim(),session,pnl:Number(pnl),risk:Math.max(0,Number(risk)||0),before,after,setup,followedPlan,notes})}
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><form className="trade-modal" onSubmit={submit}><div className="modal-header"><div><div className="eyebrow">TRADE RECORD / {initial?'EDIT':'NEW ENTRY'}</div><h2>{initial?'Update trade':'Log a trade'}</h2><p>Capture the result and the decision behind it.</p></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={19}/></button></div><div className="form-grid"><label>TRADE DATE<input type="date" value={date} onChange={e=>setDate(e.target.value)} required/></label><label>INSTRUMENT<input value={instrument} onChange={e=>setInstrument(e.target.value)} placeholder="e.g. NAS100" required/></label><label>DIRECTION<select value={direction} onChange={e=>setDirection(e.target.value as 'Long'|'Short')}><option>Long</option><option>Short</option></select></label><label>SESSION<select value={session} onChange={e=>setSession(e.target.value)}><option>Asia</option><option>London</option><option>New York</option><option>Other</option></select></label><label>NET P&L (USD)<input type="number" step="0.01" value={pnl} onChange={e=>setPnl(e.target.value)} placeholder="e.g. 125.50" required/></label><label>RISK AMOUNT (USD)<input type="number" min="0" step="0.01" value={risk} onChange={e=>setRisk(e.target.value)} placeholder="e.g. 50"/></label><label className="full-field">STRATEGY / SETUP<input value={strategy} onChange={e=>setStrategy(e.target.value)} placeholder="e.g. NY AM FVG continuation"/></label><label>PRE-TRADE STATE<select value={before} onChange={e=>setBefore(e.target.value)}>{['Calm','Confident','Hesitant','Fearful','FOMO','Frustrated','Revenge','Overconfident'].map(x=><option key={x}>{x}</option>)}</select></label><label>POST-TRADE STATE<select value={after} onChange={e=>setAfter(e.target.value)}>{['Calm','Confident','Hesitant','Fearful','FOMO','Frustrated','Revenge','Overconfident'].map(x=><option key={x}>{x}</option>)}</select></label><label>SETUP QUALITY<select value={setup} onChange={e=>setSetup(e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></label><label className="check-field"><input type="checkbox" checked={followedPlan} onChange={e=>setFollowedPlan(e.target.checked)}/> Followed my trading plan</label><label className="full-field">DECISION NOTES<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Market context, confluences, entry reasoning, exit decision, mistakes or lessons..."/></label></div><div className="modal-footer"><span>Stored privately in this browser.</span><div><button type="button" className="button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button-primary"><Check size={15}/>{initial?'Save changes':'Save trade'}</button></div></div></form></div>
}

export default App
