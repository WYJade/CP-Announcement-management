import { useState, useRef, useEffect } from 'react'
import {
  Search, ChevronDown, ChevronLeft, ChevronRight,
  X, SlidersHorizontal, Download, RefreshCw,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
type SOStatus = 'All' | 'Imported' | 'On Hold' | 'Allocated' | 'Deallocated' | 'Warehouse Processing' | 'Shipped' | 'Cancelled' | 'Exception' | 'Cancelling'

interface SalesOrderRow {
  id: string
  orderNo: string
  status: Exclude<SOStatus, 'All'>
  channel: string
  channelName: string
  channelSalesOrderNo: string
  referenceNo: string
  orderDate: string
  ingested: string
  shippingCarrier: string
  trackingNo: string
  shipTo: string
  customer: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const MOCK_SALES: SalesOrderRow[] = [
  { id:'1',  orderNo:'SO01983818', status:'Shipped',              channel:'-', channelName:'-',    channelSalesOrderNo:'UPD89',       referenceNo:'UPD89',        orderDate:'2026/8/28 08:00:00',  ingested:'2026/9/11 09:19:21',  shippingCarrier:'UNKNWN',  trackingNo:'-',          shipTo:'ADOORN LLC', customer:'ADOORN LLC' },
  { id:'2',  orderNo:'SO01983303', status:'Cancelled',            channel:'-', channelName:'-',    channelSalesOrderNo:'UPD89',       referenceNo:'UPD89',        orderDate:'2026/8/28 08:00:00',  ingested:'2026/9/17 41:11:11',  shippingCarrier:'ROUTE',   trackingNo:'-',          shipTo:'ADOORN LLC', customer:'ADOORN LLC' },
  { id:'3',  orderNo:'SO01406808', status:'Exception',            channel:'-', channelName:'-',    channelSalesOrderNo:'3064043288',  referenceNo:'3064043288',   orderDate:'2026/5/14 08:00:00',  ingested:'2026/6/5 09:22:01',   shippingCarrier:'ROUTE',   trackingNo:'-',          shipTo:'TCL NORTH AMERICA', customer:'TCL NORTH AMERICA' },
  { id:'4',  orderNo:'SO01398956', status:'Warehouse Processing', channel:'-', channelName:'-',    channelSalesOrderNo:'8135471406',  referenceNo:'8135471406',   orderDate:'2026/5/25 08:00:00',  ingested:'2026/5/28 22:51:19',  shippingCarrier:'-',       trackingNo:'-',          shipTo:'TCL NORTH AMERICA', customer:'TCL NORTH AMERICA' },
  { id:'5',  orderNo:'SO01377486', status:'Shipped',              channel:'-', channelName:'-',    channelSalesOrderNo:'3784700933_6',referenceNo:'3784700933_6', orderDate:'2026/4/22 08:00:00',  ingested:'2026/5/21 14:00:57',  shippingCarrier:'Fedex',   trackingNo:'789123456',  shipTo:'VIZIO',      customer:'VIZIO' },
  { id:'6',  orderNo:'SO01373953', status:'Shipped',              channel:'-', channelName:'-',    channelSalesOrderNo:'3784700933 5',referenceNo:'3784700933 5', orderDate:'2026/4/22 08:00:00',  ingested:'2026/5/18 13:36:03',  shippingCarrier:'Fedex',   trackingNo:'789123457',  shipTo:'VIZIO',      customer:'VIZIO' },
  { id:'7',  orderNo:'SO01357630', status:'Shipped',              channel:'-', channelName:'-',    channelSalesOrderNo:'3784700933',  referenceNo:'3784700933',   orderDate:'2026/4/22 08:00:00',  ingested:'2026/5/12 11:25:34',  shippingCarrier:'UPS',     trackingNo:'1Z456789',   shipTo:'SAMSUNG',    customer:'SAMSUNG' },
  { id:'8',  orderNo:'SO01350021', status:'Allocated',            channel:'-', channelName:'-',    channelSalesOrderNo:'BOM-44512',   referenceNo:'BOM-44512',    orderDate:'2026/4/18 08:00:00',  ingested:'2026/4/20 09:12:44',  shippingCarrier:'-',       trackingNo:'-',          shipTo:'LG ELECTRONICS', customer:'LG ELECTRONICS' },
  { id:'9',  orderNo:'SO01344883', status:'On Hold',              channel:'-', channelName:'-',    channelSalesOrderNo:'ORD-99201',   referenceNo:'ORD-99201',    orderDate:'2026/4/10 08:00:00',  ingested:'2026/4/12 15:30:00',  shippingCarrier:'-',       trackingNo:'-',          shipTo:'ADOORN LLC', customer:'ADOORN LLC' },
  { id:'10', orderNo:'SO01340112', status:'Imported',             channel:'-', channelName:'-',    channelSalesOrderNo:'IMP-30011',   referenceNo:'IMP-30011',    orderDate:'2026/4/5 08:00:00',   ingested:'2026/4/6 10:00:00',   shippingCarrier:'-',       trackingNo:'-',          shipTo:'TCL NORTH AMERICA', customer:'TCL NORTH AMERICA' },
]

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  'Shipped':              { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  'Cancelled':            { bg: 'bg-gray-100',    text: 'text-gray-500' },
  'Exception':            { bg: 'bg-red-100',     text: 'text-red-600' },
  'Warehouse Processing': { bg: 'bg-amber-100',   text: 'text-amber-700' },
  'Allocated':            { bg: 'bg-blue-100',    text: 'text-blue-700' },
  'Deallocated':          { bg: 'bg-orange-100',  text: 'text-orange-600' },
  'On Hold':              { bg: 'bg-yellow-100',  text: 'text-yellow-700' },
  'Imported':             { bg: 'bg-violet-100',  text: 'text-violet-700' },
  'Cancelling':           { bg: 'bg-pink-100',    text: 'text-pink-700' },
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { bg: 'bg-gray-100', text: 'text-gray-500' }
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${cfg.bg} ${cfg.text}`}>
      {status}
    </span>
  )
}

// ─── Status tabs ──────────────────────────────────────────────────────────────
const ALL_STATUSES: SOStatus[] = ['All','Imported','On Hold','Allocated','Deallocated','Warehouse Processing','Shipped','Cancelled','Exception','Cancelling']

const SEARCH_FIELDS = ['SO', 'Channel SO', 'Reference No.']
const SORT_FIELDS   = ['Order No.', 'Order Date', 'Ingested', 'Status']
const PAGE_SIZE = 10

export default function SalesOrderPage() {
  const [activeTab, setActiveTab]   = useState<SOStatus>('All')
  const [searchText, setSearchText] = useState('')
  const [searchField, setSearchField] = useState('SO')
  const [sortField, setSortField]   = useState('Order No.')
  const [page, setPage]             = useState(1)
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set())
  const [actionsOpen, setActionsOpen]   = useState(false)
  const [advSearchOpen, setAdvSearchOpen] = useState(false)
  const [colsOpen, setColsOpen]         = useState(false)
  const actionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function h(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) setActionsOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const counts = ALL_STATUSES.reduce((acc, s) => {
    acc[s] = s === 'All' ? MOCK_SALES.length : MOCK_SALES.filter(r => r.status === s).length
    return acc
  }, {} as Record<SOStatus, number>)

  const filtered = MOCK_SALES.filter(r => {
    if (activeTab !== 'All' && r.status !== activeTab) return false
    if (searchText) {
      const q = searchText.toLowerCase()
      const hay = searchField === 'SO' ? r.orderNo
                : searchField === 'Channel SO' ? r.channelSalesOrderNo
                : r.referenceNo
      if (!hay.toLowerCase().includes(q)) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function toggleRow(id: string) {
    setSelectedRows(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }
  function toggleAll() {
    if (selectedRows.size === pageRows.length) setSelectedRows(new Set())
    else setSelectedRows(new Set(pageRows.map(r => r.id)))
  }

  return (
    <div className="p-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-1">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales Order</h1>
          <p className="text-sm text-gray-500 mt-0.5">View linked-channel sales orders and manage OMS allocation operations.</p>
        </div>
        {/* Actions button */}
        <div className="relative" ref={actionsRef}>
          <button
            onClick={() => setActionsOpen(v => !v)}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700"
          >
            Actions <ChevronDown size={14} />
          </button>
          {actionsOpen && (
            <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-30">
              {['Export Selected','Export All','Allocate','Deallocate','Hold','Cancel'].map(action => (
                <button key={action} onClick={() => setActionsOpen(false)}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl">
                  {action}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Status tabs ── */}
      <div className="flex items-center gap-0.5 mt-4 mb-4 overflow-x-auto">
        {ALL_STATUSES.map(tab => (
          <button key={tab} onClick={() => { setActiveTab(tab); setPage(1) }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {tab}
            <span className={`text-[10px] px-1 py-0.5 rounded-full font-bold ${
              activeTab === tab ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'
            }`}>{counts[tab]}</span>
          </button>
        ))}
      </div>

      {/* ── Search bar ── */}
      <div className="flex items-center gap-2 mb-4">
        {/* Search input + field selector */}
        <div className="flex border border-gray-300 rounded-lg overflow-hidden bg-white flex-1 max-w-md">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={searchText} onChange={e => { setSearchText(e.target.value); setPage(1) }}
              placeholder={`Search by ${searchField}...`}
              className="pl-8 pr-3 py-2 text-xs focus:outline-none w-48" />
          </div>
          {/* customer tag chip */}
          <div className="flex items-center px-2 gap-1 border-l border-gray-200 bg-gray-50">
            <span className="text-xs text-gray-500 bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">ADOORN LLC: ADOL LC0001</span>
            <button className="text-gray-400 hover:text-gray-600"><X size={12} /></button>
          </div>
        </div>
        {/* Search field selector */}
        <select value={searchField} onChange={e => setSearchField(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
          {SEARCH_FIELDS.map(f => <option key={f}>{f}</option>)}
        </select>
        {/* Sort field */}
        <select value={sortField} onChange={e => setSortField(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
          {SORT_FIELDS.map(f => <option key={f}>{f}</option>)}
        </select>
        {/* Channel selector */}
        <select className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
          <option>Channel</option>
          <option>Direct</option>
          <option>Marketplace</option>
        </select>
        {/* Advanced search */}
        <button onClick={() => setAdvSearchOpen(v => !v)}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs border rounded-lg transition-colors ${advSearchOpen ? 'bg-primary-50 border-primary-300 text-primary-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
          <SlidersHorizontal size={12} /> Advanced Search
        </button>
        <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-400">
          <RefreshCw size={14} />
        </button>
        <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-400">
          <Download size={14} />
        </button>
      </div>

      {/* Advanced search panel */}
      {advSearchOpen && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4 grid grid-cols-4 gap-3">
          {['Customer', 'Facility', 'Ship To', 'Carrier', 'Order Date From', 'Order Date To', 'Ingested From', 'Ingested To'].map(label => (
            <div key={label}>
              <label className="block text-xs text-gray-500 mb-1">{label}</label>
              <input type="text" placeholder={label} className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-primary-400" />
            </div>
          ))}
          <div className="col-span-4 flex justify-end gap-2 mt-1">
            <button onClick={() => setAdvSearchOpen(false)} className="px-4 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-100">Reset</button>
            <button className="px-4 py-1.5 text-xs bg-primary-600 text-white rounded-lg hover:bg-primary-700">Search</button>
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {/* Table header bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <span className="text-sm font-semibold text-gray-800">
            Sales Orders
            <span className="ml-2 text-xs font-normal text-gray-400">{filtered.length} results</span>
          </span>
          <div className="flex items-center gap-2">
            {selectedRows.size > 0 && (
              <span className="text-xs text-primary-600 font-medium">{selectedRows.size} selected</span>
            )}
            <button onClick={() => setColsOpen(v => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">
              Columns
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="w-8 py-3 px-3">
                  <input type="checkbox" checked={selectedRows.size === pageRows.length && pageRows.length > 0}
                    onChange={toggleAll} className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                </th>
                {['Order No.','Status','Channel','Channel Name','Channel Sales Order No.','Reference No.','Order Date','Ingested','Shipping Carrier'].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pageRows.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-16">
                  <Search size={28} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-sm text-gray-400">No sales orders found</p>
                </td></tr>
              ) : pageRows.map(row => (
                <tr key={row.id}
                  className={`hover:bg-gray-50/60 transition-colors ${selectedRows.has(row.id) ? 'bg-primary-50/40' : ''}`}>
                  <td className="py-3 px-3">
                    <input type="checkbox" checked={selectedRows.has(row.id)}
                      onChange={() => toggleRow(row.id)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                  </td>
                  <td className="py-3 px-3">
                    <button className="text-primary-600 hover:text-primary-800 hover:underline font-medium text-xs">
                      {row.orderNo}
                    </button>
                  </td>
                  <td className="py-3 px-3"><StatusBadge status={row.status} /></td>
                  <td className="py-3 px-3 text-gray-500">{row.channel}</td>
                  <td className="py-3 px-3 text-gray-500">{row.channelName}</td>
                  <td className="py-3 px-3 text-gray-700">{row.channelSalesOrderNo}</td>
                  <td className="py-3 px-3 text-gray-500">{row.referenceNo}</td>
                  <td className="py-3 px-3 text-gray-500 whitespace-nowrap">{row.orderDate}</td>
                  <td className="py-3 px-3 text-gray-500 whitespace-nowrap">{row.ingested}</td>
                  <td className="py-3 px-3 text-gray-600">{row.shippingCarrier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer — total + pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/40">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>Total {filtered.length} Items</span>
            <span>Show</span>
            <select className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none">
              <option>20</option><option>50</option><option>100</option>
            </select>
            <span>per page · {page} of {totalPages}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(1)} disabled={page === 1}
              className="px-2 py-1 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30">First</button>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={13} /></button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`px-2.5 py-1 rounded text-xs font-medium ${p === page ? 'bg-primary-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={13} /></button>
            <button onClick={() => setPage(totalPages)} disabled={page === totalPages}
              className="px-2 py-1 text-xs border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-30">Next</button>
          </div>
        </div>
      </div>
    </div>
  )
}
