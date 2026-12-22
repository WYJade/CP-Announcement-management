import { useState, useRef, useEffect } from 'react'
import {
  PanelLeft,
  Home,
  HelpCircle,
  Bot,
  BarChart2,
  ChevronDown,
  Users2,
  BookOpen,
  Moon,
  Sun,
  Heart,
  X,
  Send,
  RefreshCw,
  Image,
  Users,
  Sparkles,
} from 'lucide-react'
import { useI18n } from '../../context/I18nContext'
import { useNavigate, useLocation } from 'react-router-dom'
import LanguageSwitcher from './LanguageSwitcher'
import { useFavorites } from '../../context/FavoritesContext'
import { useRole } from '../../context/RoleContext'
import { useAssistant } from '../../context/AssistantContext'

const PANEL_WIDTH = 360

// ─── Path �?readable label ────────────────────────────────────────────────────
function getPageLabel(pathname: string): string {
  const map: Record<string, string> = {
    '/': 'Home', '/home': 'Home', '/dashboard/otif': 'OTIF Dashboard', '/dashboard/kpi': 'KPI Dashboard',
    '/insights': 'Insights', '/inbound/inquiry': 'Inbound Inquiry', '/inventory/activity': 'Inventory Activity',
    '/outbound/inquiry': 'Outbound Inquiry', '/outbound/freight-quote': 'Freight Quote',
    '/international-new/tracking': 'International Tracking', '/finance/invoices': 'Invoice',
    '/support/requests': 'My Requests', '/sales/wholesale': 'Wholesale Orders', '/sales/retail': 'Retail Orders',
    '/shipping/shipments': 'Shipments', '/shipping/tracking': 'Tracking', '/agents': 'AI Agents',
    '/finance/claims': 'Claims',
  }
  return map[pathname] ?? pathname.split('/').pop()?.replace(/-/g, ' ') ?? 'Page'
}

// ─── Chat helpers ─────────────────────────────────────────────────────────────
interface ChatMsg { role: 'user' | 'assistant'; text: string }

function getChatPageLabel(pathname: string): string {
  if (pathname === '/' || pathname === '/home') return 'Home Dashboard'
  if (pathname.startsWith('/dashboard/otif')) return 'OTIF Dashboard'
  if (pathname.startsWith('/dashboard/kpi')) return 'KPI Dashboard'
  if (pathname.startsWith('/insights')) return 'Insights Builder'
  if (pathname.startsWith('/inbound')) return 'Inbound'
  if (pathname.startsWith('/inventory')) return 'Inventory'
  if (pathname.startsWith('/outbound')) return 'Outbound'
  if (pathname.startsWith('/international-new/tracking')) return 'International Tracking'
  if (pathname.startsWith('/international')) return 'International'
  if (pathname.startsWith('/finance')) return 'Finance'
  if (pathname.startsWith('/support')) return 'Service & Support'
  if (pathname.startsWith('/sales')) return 'Sales Orders'
  if (pathname.startsWith('/shipping')) return 'Supply Chain'
  if (pathname.startsWith('/agents')) return 'AI Agents'
  return 'Client Portal'
}

function getReply(question: string, page: string): string {
  const q = question.toLowerCase()
  if (q.includes('track') && q.includes('order')) return `I can help you track that order. Please check the Shipment Tracking page for real-time status, or use the search bar to look up by order number.`
  if (q.includes('freight') || q.includes('quote')) return `To calculate freight cost, go to Outbound �?Freight Quote. Fill in origin, destination, dimensions, and weight.`
  if (q.includes('claim') || q.includes('dispute')) return `On the **${page}** page you can file new claims, track existing ones, and view dispute history. Click "File New Claim" to start.`
  if (q.includes('help') || q.includes('how')) return `On the **${page}** page, use the filters at the top to search by date, customer, or status. Click any row to view details.`
  if (q.includes('export') || q.includes('download')) return `On **${page}**, use the Export button at the top right of the table.`
  if (q.includes('filter') || q.includes('search')) return `On **${page}**, use the filter panel at the top. Filter by date range, customer, status, and more.`
  return `You're on **${page}**. I'm here to help you navigate, interpret data, or take actions. What would you like to know?`
}

const QUICK_PROMPTS = [
  'track order DO00036423',
  'Calculate freight cost',
  'Get a freight quote for shipping 5 non-stackable items (each 33x33x33 inches, 33 lbs, class 50, NMFC code nmfc) from Los Angeles, CA 90012 to Westchester, CA 90045',
]

// ─── Assistant chat body (reusable below header row) ─────────────────────────
function AssistantBody({ onReset }: { onReset?: () => void }) {
  const location = useLocation()
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [hasStarted, setHasStarted] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const page = getChatPageLabel(location.pathname)

  useEffect(() => { setMessages([]); setHasStarted(false) }, [location.pathname])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = (text?: string) => {
    const msg = (text ?? input).trim()
    if (!msg) return
    setInput('')
    setHasStarted(true)
    const reply = getReply(msg, page)
    setMessages(prev => [...prev, { role: 'user', text: msg }, { role: 'assistant', text: reply }])
  }

  const reset = () => { setMessages([]); setHasStarted(false); onReset?.() }

  const formatText = (t: string) => t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

  return (
    <>
      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-white">
        {!hasStarted ? (
          <div className="flex flex-col items-center px-6 pt-10 pb-4">
            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Welcome to AI Assistant</h2>
            <p className="text-xs text-gray-500 text-center mb-6 leading-relaxed max-w-xs">
              This is a chat agent to help query and operate on the web pages
            </p>
            <p className="text-xs font-medium text-gray-600 mb-3 self-start">You can try asking me:</p>
            <div className="w-full space-y-2">
              {QUICK_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  onClick={() => send(p)}
                  className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-700 transition-all leading-relaxed"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="px-4 py-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} gap-2.5`}>
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 bg-violet-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    <Bot size={12} className="text-violet-600" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-sm'
                      : 'bg-gray-50 border border-gray-100 text-gray-700 rounded-bl-sm'
                  }`}
                  dangerouslySetInnerHTML={{ __html: formatText(m.text) }}
                />
              </div>
            ))}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 bg-white shrink-0 px-4 py-3">
        <div className="flex items-center bg-gray-100 rounded-xl px-3 py-2.5 focus-within:bg-white focus-within:ring-1 focus-within:ring-primary-300 transition-all">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask anything..."
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent"
            autoFocus
          />
        </div>
        <div className="flex items-center justify-between mt-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <button className="w-7 h-7 bg-violet-600 rounded-full flex items-center justify-center hover:bg-violet-700 transition-colors">
              <Sparkles size={12} className="text-white" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors">
              <Users size={14} />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors">
              <Image size={14} />
            </button>
            <button
              onClick={() => send()}
              disabled={!input.trim()}
              className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center hover:bg-violet-700 disabled:bg-gray-200 transition-colors"
            >
              <Send size={13} className="text-white" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Customer Switcher ───────────────────────────────────────────────────────
const CUSTOMERS_LIST = [
  { name: 'ADOORN LLC',                 code: 'ADOLLC0001' },
  { name: 'DAGNE DOVER',                code: 'DAGDOV0002' },
  { name: '5 Star Apparel LLC',         code: 'OGROUP0001' },
  { name: 'RITUAL BEVERAGE COMPANY',    code: 'RITBEV0001' },
  { name: 'SharkNinja Sales Company',   code: 'SHANIN0001' },
  { name: 'TCL NORTH AMERICA',          code: 'TCLNOR0001' },
]

function CustomerSwitcher() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(CUSTOMERS_LIST[0])
  const [searchText, setSearchText] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const filtered = CUSTOMERS_LIST.filter(c =>
    `${c.name} ${c.code}`.toLowerCase().includes(searchText.toLowerCase())
  )

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 hover:border-primary-300 transition-all max-w-[220px]"
      >
        <span className="truncate">{selected.name}-{selected.code}</span>
        <ChevronDown size={12} className={`text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 w-72 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="px-3 pt-3 pb-2">
            <div className="relative">
              <input
                autoFocus
                type="text"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="Search..."
                className="w-full border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-xs focus:outline-none focus:border-primary-400"
              />
              {searchText && (
                <button onClick={() => setSearchText('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X size={12} />
                </button>
              )}
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No customers found</p>
            ) : filtered.map(c => (
              <button
                key={c.code}
                onClick={() => { setSelected(c); setOpen(false); setSearchText('') }}
                className={`w-full text-left px-4 py-2.5 text-xs transition-colors flex items-center justify-between gap-2 ${
                  selected.code === c.code ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{c.name}({c.code})</span>
                {selected.code === c.code && <span className="w-1.5 h-1.5 rounded-full bg-primary-600 shrink-0" />}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-gray-100">
            <button onClick={() => { setOpen(false); setSearchText('') }}
              className="px-4 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={() => { setOpen(false); setSearchText('') }}
              className="px-4 py-1.5 text-xs text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-medium">
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Header ───────────────────────────────────────────────────────────────────
function Header() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const { isFavorited, toggleFavorite } = useFavorites()
  const { role } = useRole()
  const { assistantOpen, setAssistantOpen } = useAssistant()
  const [helpOpen, setHelpOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const helpRef = useRef<HTMLDivElement>(null)

  const currentPath = location.pathname
  const currentLabel = getPageLabel(currentPath)
  const favorited = isFavorited(currentPath)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) setHelpOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <>
      {/* ── Main header bar ───────────────────────────────────────────────── */}
      <header
        className="h-14 bg-white border-b border-gray-200 fixed top-0 left-56 z-30 flex items-center px-4 transition-all duration-200"
        style={{ right: assistantOpen ? `${PANEL_WIDTH}px` : '0' }}
      >
        {/* Left */}
        <div className="flex items-center gap-3">
          <PanelLeft size={16} className="text-gray-500 cursor-pointer hover:text-gray-700" />
          <Home size={16} className="text-gray-700 cursor-pointer hover:text-gray-900" onClick={() => navigate('/')} />
          <button
            onClick={() => toggleFavorite(currentPath, currentLabel)}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            title={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
          >
            <Heart size={16} className={`transition-colors ${favorited ? 'text-rose-500 fill-rose-500' : 'text-gray-400 hover:text-rose-400'}`} />
          </button>
          <button onClick={() => navigate('/insights')} className="p-1.5 rounded-md hover:bg-gray-100 transition-colors group" title="Insights">
            <BarChart2 size={16} className={`transition-colors ${location.pathname === '/insights' ? 'text-emerald-600' : 'text-emerald-400 group-hover:text-emerald-600'}`} />
          </button>
          {/* Customer Switcher */}
          <CustomerSwitcher />
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 ml-auto">
          <div ref={helpRef} className="relative" data-tour="help-support">
            <button
              onClick={() => setHelpOpen(v => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-colors ${helpOpen ? 'bg-indigo-50 text-indigo-600' : 'hover:bg-gray-100 text-indigo-400 hover:text-indigo-600'}`}
            >
              <HelpCircle size={15} />
              <span className="text-xs font-medium">Help &amp; Support</span>
              <ChevronDown size={11} className={`transition-transform ${helpOpen ? 'rotate-180' : ''}`} />
            </button>
            {helpOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                <a href="https://help.item.com/" target="_blank" rel="noopener noreferrer" onClick={() => setHelpOpen(false)}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-xs text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100">
                  <BookOpen size={13} className="text-indigo-400 shrink-0" />
                  <div className="text-left"><p className="font-medium">Help Center</p><p className="text-[10px] text-gray-400">Browse docs &amp; guides</p></div>
                </a>
                <button onClick={() => { navigate('/support/requests'); setHelpOpen(false) }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-xs text-gray-700 hover:bg-gray-50 transition-colors">
                  <Users2 size={13} className="text-indigo-400 shrink-0" />
                  <div className="text-left"><p className="font-medium">Service &amp; Support</p><p className="text-[10px] text-gray-400">My requests & tickets</p></div>
                </button>
              </div>
            )}
          </div>

          <button onClick={() => setDarkMode(v => !v)} className="p-1.5 rounded-md hover:bg-gray-100 transition-colors">
            {darkMode ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} className="text-gray-500 hover:text-gray-700" />}
          </button>

          <LanguageSwitcher />

          {assistantOpen ? (
            <div className="flex items-center gap-1">
              <button onClick={() => setAssistantOpen(false)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors">
                <X size={13} /><span>Assistant</span>
              </button>
              <button onClick={() => setDarkMode(v => !v)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 transition-colors">
                {darkMode ? <Sun size={14} className="text-amber-500" /> : <Moon size={14} />}
              </button>
              <button onClick={() => setResetKey(k => k + 1)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 transition-colors">
                <RefreshCw size={13} />
              </button>
            </div>
          ) : (
            <button onClick={() => setAssistantOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border bg-white text-gray-700 border-gray-200 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 transition-all"
              title="Open AI Assistant">
              <Bot size={14} className="text-primary-500" />
              <span>Assistant</span>
            </button>
          )}
        </div>
      </header>

      {assistantOpen && (
        <div
          className="fixed top-14 right-0 bottom-0 z-[9999] flex flex-col bg-white border-l border-gray-200 shadow-2xl assistant-panel"
          style={{ width: `${PANEL_WIDTH}px` }}
        >
          <div className="shrink-0 flex items-center gap-2.5 px-4 py-3 border-b border-gray-100 bg-white">
            <div className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center shrink-0">
              <Bot size={15} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-800">AI Assistant</span>
          </div>
          <AssistantBody key={resetKey} onReset={() => setResetKey(k => k + 1)} />
        </div>
      )}

      <style>{`
        .assistant-panel {
          animation: assistantSlideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes assistantSlideIn {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
      `}</style>
    </>
  )
}

export default Header
