import { useState, useMemo, useRef, useEffect } from 'react'
import {
  CheckCircle2, XCircle, Lock, ChevronDown, Download, X,
  ArrowLeft, AlertCircle, ExternalLink, Clock,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

// ─── Types ────────────────────────────────────────────────────────────────────
type ViewMode = 'overview' | 'detail' | 'timeline'
type CustomerKey = 'ember' | 'tcl'

interface NotCountedItem { text: string; link: string | null }
interface KPICardData {
  id: string; title: string; percentage: number; target: number | null
  numerator: number; denominator: number; desc: string; period?: string
  notCounted?: NotCountedItem[]; linkType: 'orders' | 'receipts'
}
interface FacilityCell { count: number | null; share: number | null; clickable?: boolean; isDecimal?: boolean; isDerived?: boolean }
interface TCLRow { measure: string; elPaso: FacilityCell; seabrook: FacilityCell; cesanek: FacilityCell }
interface TCLKPIGroup { id: string; title: string; rows: TCLRow[] }

// ─── Ember KPI data (Nov 2026, locked) ───────────────────────────────────────
const EMBER_KPIS: KPICardData[] = [
  {
    id: 'dock-to-stock', title: 'Dock-to-stock within 48 business hours',
    percentage: 100.0, target: 95, numerator: 41, denominator: 41,
    desc: '41 of 41 receipts closed within 48 business hours',
    notCounted: [
      { text: '1 receipt still open at month end (RN-174855)', link: 'RN-174855' },
      { text: '0 data exceptions', link: null },
    ],
    linkType: 'receipts',
  },
  {
    id: 'b2b-48h', title: 'B2B 48-hour SLA',
    percentage: 98.4, target: 95, numerator: 183, denominator: 186,
    desc: '183 of 186 orders shipped by the deadline · 3 late',
    notCounted: [
      { text: '58 pending — not shipped, deadline after the report run', link: null },
      { text: '1 internal transfer', link: null },
    ],
    linkType: 'orders',
  },
  {
    id: 'b2c-sla', title: 'B2C / small parcel SLA',
    percentage: 82.9, target: 95, numerator: 29265, denominator: 35306,
    desc: '29,265 of 35,306 orders shipped on time · 6,041 late',
    period: 'Orders received Oct 31 11:00 – Nov 30 11:00 (operational days Nov 1–30)',
    linkType: 'orders',
  },
]

// ─── TCL KPI data (Nov 2026, locked) ─────────────────────────────────────────
const TCL_KPIS: TCLKPIGroup[] = [
  {
    id: 'inbound-offload', title: 'Inbound Live Offload Entry Turnaround',
    rows: [
      { measure: '< 6 hour',              elPaso:{ count:12,   share:92.3, clickable:true }, seabrook:{ count:14, share:70.0, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: '< 24 hour',             elPaso:{ count:12,   share:92.3, clickable:true }, seabrook:{ count:15, share:75.0, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: '< 48 hour',             elPaso:{ count:12,   share:92.3, clickable:true }, seabrook:{ count:15, share:75.0, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total Live Offload Finished', elPaso:{ count:13, share:null, clickable:true }, seabrook:{ count:20, share:null, clickable:true }, cesanek:{ count:0, share:null } },
    ],
  },
  {
    id: 'inbound-rn-devan', title: 'Inbound RN Devan to Close Duration',
    rows: [
      { measure: 'Ocean RN Closed within 1 day', elPaso:{ count:0, share:null }, seabrook:{ count:2, share:100.0, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total Ocean RN',               elPaso:{ count:0, share:null }, seabrook:{ count:2, share:null, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'MASA RN Closed within 2 days', elPaso:{ count:1122, share:99.0, clickable:true }, seabrook:{ count:24, share:96.0, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total MASA RN',                elPaso:{ count:1133, share:null, clickable:true }, seabrook:{ count:25, share:null, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total Receipt Closed',          elPaso:{ count:1133, share:null, clickable:true }, seabrook:{ count:27, share:null, clickable:true }, cesanek:{ count:0, share:null } },
    ],
  },
  {
    id: 'outbound-load', title: 'Outbound Live Load Entry Turnaround',
    rows: [
      { measure: '< 2 hour',               elPaso:{ count:563,  share:31.5, clickable:true }, seabrook:{ count:29,  share:80.6, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total Live Load Finished', elPaso:{ count:1785, share:null, clickable:true }, seabrook:{ count:36,  share:null, clickable:true }, cesanek:{ count:0, share:null } },
    ],
  },
  {
    id: 'shipment-ship-no-later', title: 'Shipment on Time (From Ship No Later Date)',
    rows: [
      { measure: 'DN Shipped within 10 days', elPaso:{ count:1675, share:61.4, clickable:true }, seabrook:{ count:151, share:72.6, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total Orders Shipped',       elPaso:{ count:2728, share:null, clickable:true }, seabrook:{ count:208, share:null, clickable:true }, cesanek:{ count:0, share:null } },
    ],
  },
  {
    id: 'shipment-order-creation', title: 'Shipment on Time (From Order Creation)',
    rows: [
      { measure: 'DN Shipped within 10 days', elPaso:{ count:1672, share:61.3, clickable:true }, seabrook:{ count:151, share:72.6, clickable:true }, cesabrook:{ count:0, share:null }, cesanek:{ count:0, share:null } },
      { measure: 'Total Orders Shipped',       elPaso:{ count:2728, share:null, clickable:true }, seabrook:{ count:208, share:null, clickable:true }, cesanek:{ count:0, share:null } },
    ] as TCLRow[],
  },
  {
    id: 'unappointed-aging', title: 'Outbound Order Unappointed Aging',
    rows: [
      { measure: '< 5 days',    elPaso:{ count:1693, share:84.1, clickable:true }, seabrook:{ count:144, share:72.0, clickable:true }, cesanek:{ count:0, share:null } },
      { measure: 'Total Orders', elPaso:{ count:2013, share:null, clickable:true }, seabrook:{ count:200, share:null, clickable:true }, cesanek:{ count:0, share:null } },
    ],
  },
  {
    id: 'inventory-cuft', title: 'Inventory CuFt to SqFt Ratio',
    rows: [
      { measure: 'CuFt',  elPaso:{ count:1571792.42, share:null, clickable:true, isDecimal:true }, seabrook:{ count:257144.13, share:null, clickable:true, isDecimal:true }, cesanek:{ count:0, share:null } },
      { measure: 'SqFt',  elPaso:{ count:188542.18,  share:null, isDecimal:true }, seabrook:{ count:52467.55, share:null, isDecimal:true }, cesanek:{ count:0, share:null } },
      { measure: 'Ratio', elPaso:{ count:8.34, share:null, isDecimal:true, isDerived:true }, seabrook:{ count:4.90, share:null, isDecimal:true, isDerived:true }, cesanek:{ count:null, share:null } },
    ],
  },
  {
    id: 'cost-per-cube', title: 'Cost per Cube',
    rows: [
      { measure: 'CuFt Received', elPaso:{ count:2759237.10, share:null, isDecimal:true }, seabrook:{ count:18580.90,  share:null, isDecimal:true }, cesanek:{ count:0, share:null } },
      { measure: 'CuFt Shipped',  elPaso:{ count:3505985.25, share:null, isDecimal:true }, seabrook:{ count:34086.40,  share:null, isDecimal:true }, cesanek:{ count:0, share:null } },
    ],
  },
]

// ─── B2C detail daily data ────────────────────────────────────────────────────
const DAILY_DATA = (() => {
  const data: { day: number; onTime: number; late: number; total: number }[] = []
  const lateMap: Record<number, number> = { 7:315, 8:90, 9:332, 27:1594, 28:1680, 29:480, 30:180 }
  const totalMap: Record<number, number> = { 7:900, 8:300, 9:950, 27:2150, 28:2800, 29:1600, 30:1200 }
  for (let d = 1; d <= 30; d++) {
    const total = totalMap[d] ?? (d <= 5 ? 400 + d * 50 : 700 + (d % 7) * 80)
    const late = lateMap[d] ?? Math.round(total * 0.025)
    data.push({ day: d, total, late, onTime: total - late })
  }
  return data
})()

// ─── B2C orders ───────────────────────────────────────────────────────────────
const B2C_ORDERS = [
  { id:'DN-3500663', received:'11/26 11:46:07', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:41:55', lateBy:'7 h 42 m', result:'Late', status:'Shipped' },
  { id:'DN-3500639', received:'11/26 11:46:18', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:35:36', lateBy:'7 h 35 m', result:'Late', status:'Shipped' },
  { id:'DN-3500644', received:'11/26 11:46:18', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:44:48', lateBy:'7 h 45 m', result:'Late', status:'Shipped' },
  { id:'DN-3500647', received:'11/26 11:46:18', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:40:58', lateBy:'7 h 41 m', result:'Late', status:'Shipped' },
  { id:'DN-3500648', received:'11/26 11:46:18', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:43:35', lateBy:'7 h 44 m', result:'Late', status:'Shipped' },
  { id:'DN-3500652', received:'11/26 11:46:18', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:41:25', lateBy:'7 h 41 m', result:'Late', status:'Shipped' },
  { id:'DN-3500671', received:'11/26 11:46:22', day:26, promisedDay:'11/27', deadline:'11/27 23:59:59', shipped:'11/28 07:45:43', lateBy:'7 h 46 m', result:'Late', status:'Shipped' },
  { id:'DN-3498120', received:'11/01 10:30:15', day:1,  promisedDay:'11/01', deadline:'11/01 23:59:59', shipped:'11/01 18:22:00', lateBy:'—', result:'On time', status:'Shipped' },
  { id:'DN-3498121', received:'11/01 10:45:00', day:1,  promisedDay:'11/01', deadline:'11/01 23:59:59', shipped:'11/01 19:05:00', lateBy:'—', result:'On time', status:'Shipped' },
]

// ─── Timeline data ────────────────────────────────────────────────────────────
const TIMELINE = {
  id: 'ET-95595',
  kpi: 'Outbound Live Load Entry Turnaround',
  facility: '146-El Paso',
  month: 'November 2026',
  duration: '4 h 34 m',
  withinTarget: false,
  clockStart: [
    { label: 'Driver arrived',       time: null,                 used: false },
    { label: 'Gate check-in',        time: 'Nov 27 07:31:13',    used: false },
    { label: 'Window check-in',      time: 'Nov 27 07:31:13',    used: false },
    { label: 'Order first committed',time: 'Nov 27 08:07:48',    used: true  },
  ],
  clockNote: 'DN-112855 was in commit exception at check-in, so the clock starts when it was first COMMITTED.',
  startTimeLabel: '08:07',
  clockStop: [
    { label: 'Load task finished', time: 'Nov 27 12:41:44', used: true  },
    { label: 'Dock checkout',      time: 'Nov 27 12:41:55', used: false },
    { label: 'Gate checkout',      time: null,              used: false },
  ],
  stopTimeLabel: '12:41',
  ordersOnLoad: ['DN-112855 (commit exception at check-in)', 'DN-112763', 'DN-112709', 'DN-112846'],
}

const LOAD_ENTRIES = [
  { id:'ET-95594', checkIn:'11/27 07:29:06', clockStart:'11/27 08:06:53' },
  { id:'ET-95595', checkIn:'11/27 07:31:13', clockStart:'11/27 08:07:48' },
  { id:'ET-95599', checkIn:'11/27 08:12:07', clockStart:'11/27 08:12:07' },
  { id:'ET-95597', checkIn:'11/27 08:14:44', clockStart:'11/27 08:14:44' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtPct(n: number, target: number | null): string {
  if (target === null) return `${n.toFixed(1)}%`
  // If rounding to 1 decimal crosses the target boundary, use 2 decimals
  const rounded1 = parseFloat(n.toFixed(1))
  const crossesBoundary = target !== null && ((rounded1 >= target && n < target) || (rounded1 < target && n >= target))
  return crossesBoundary ? `${n.toFixed(2)}%` : `${n.toFixed(1)}%`
}

function fmtNum(n: number | null, isDecimal?: boolean): string {
  if (n === null) return '—'
  if (isDecimal) return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return n.toLocaleString('en-US')
}

// ─── Shared filter bar ────────────────────────────────────────────────────────
function FilterBar({
  customer, facility, month,
  onCustomer, onFacility, onMonth,
  isMulti,
}: {
  customer: string; facility: string; month: string
  onCustomer: (v: string) => void; onFacility: (v: string) => void; onMonth: (v: string) => void
  isMulti?: boolean
}) {
  return (
    <div className="flex items-end gap-4">
      <div className="text-right">
        <p className="text-[10px] text-gray-400 mb-1">Customer</p>
        <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-800 hover:bg-gray-50 bg-white">
          {customer} <ChevronDown size={13} />
        </button>
      </div>
      <div className="text-right">
        <p className="text-[10px] text-gray-400 mb-1">Facility</p>
        <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-800 hover:bg-gray-50 bg-white">
          {facility} <ChevronDown size={13} />
        </button>
      </div>
      <div className="text-right">
        <p className="text-[10px] text-gray-400 mb-1">Month</p>
        <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-800 hover:bg-gray-50 bg-white">
          {month} <ChevronDown size={13} />
        </button>
      </div>
    </div>
  )
}

// ─── KPI Card (Ember style) ───────────────────────────────────────────────────
function KPICard({ kpi, onViewDetail }: { kpi: KPICardData; onViewDetail: () => void }) {
  const met = kpi.target !== null && kpi.percentage >= kpi.target
  const hasTarget = kpi.target !== null
  const pctStr = fmtPct(kpi.percentage, kpi.target)

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
      {/* Title row */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-900 leading-snug">{kpi.title}</h3>
        {hasTarget && (
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
            met ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-600 border border-red-200'
          }`}>
            {met ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
            {met ? 'Met' : 'Below target'}
          </span>
        )}
      </div>

      {/* Big percentage */}
      <div>
        <p className="text-4xl font-bold text-gray-900">{pctStr}</p>
        <p className="text-xs text-gray-600 mt-1">{kpi.desc}</p>
        {hasTarget && (
          <p className="text-xs text-gray-400 mt-0.5">Target ≥ {kpi.target}%</p>
        )}
      </div>

      {/* Not counted / Period */}
      {kpi.notCounted && kpi.notCounted.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Not Counted</p>
          <ul className="space-y-1">
            {kpi.notCounted.map((item, i) => (
              <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                <span className="mt-1 w-1 h-1 rounded-full bg-gray-400 shrink-0" />
                {item.link
                  ? <span>{item.text.replace(item.link, '')}<button className="text-primary-600 hover:underline">{item.link}</button></span>
                  : <span>{item.text}</span>
                }
              </li>
            ))}
          </ul>
        </div>
      )}

      {kpi.period && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Period</p>
          <p className="text-xs text-gray-600">{kpi.period}</p>
        </div>
      )}

      {/* View link */}
      <button onClick={onViewDetail}
        className="text-xs text-primary-600 hover:text-primary-800 font-medium flex items-center gap-1 hover:underline self-start">
        View {kpi.linkType} →
      </button>
    </div>
  )
}

// ─── Timeline Panel ───────────────────────────────────────────────────────────
function TimelinePanel({ entryId, onClose }: { entryId: string; onClose: () => void }) {
  const t = TIMELINE

  // Timeline visualisation: 07:00–13:00 → 360 min span, start=08:07(67min), stop=12:41(281min), target=2h(start+120=187min)
  const spanMin = 360
  const startMin = 67   // 08:07 from 07:00
  const stopMin  = 281  // 12:41 from 07:00
  const targetMin = startMin + 120 // 08:07 + 2h

  const toPercent = (m: number) => `${(m / spanMin * 100).toFixed(1)}%`
  const timeLabels = ['07:00','08:00','09:00','10:00','11:00','12:00','13:00']

  return (
    <div className="fixed inset-y-0 right-0 w-[420px] bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
        <div>
          <p className="text-xs text-gray-400">{t.kpi} · {t.facility} · {t.month}</p>
          <h3 className="text-xl font-bold text-gray-900 mt-1">{entryId}</h3>
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
      </div>

      <div className="px-5 py-4 space-y-5">
        {/* Duration */}
        <div>
          <p className="text-3xl font-bold text-gray-900">{t.duration}</p>
          <span className={`inline-flex items-center gap-1 mt-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            t.withinTarget ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
          }`}>
            {t.withinTarget ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
            {t.withinTarget ? `Within ${t.withinTarget} hours` : `Not within 2 hours`}
          </span>
        </div>

        {/* Timeline bar */}
        <div>
          <div className="flex justify-between text-[10px] text-gray-500 mb-1">
            <span>Start {t.startTimeLabel}</span><span>2 h</span><span></span>
          </div>
          <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
            {/* On-time segment (gray→green) */}
            <div className="absolute h-full bg-gray-400 rounded-l-full"
              style={{ left: toPercent(startMin), width: toPercent(targetMin - startMin) }} />
            {/* Overtime segment (red) */}
            <div className="absolute h-full bg-red-500"
              style={{ left: toPercent(targetMin), width: toPercent(stopMin - targetMin) }} />
            {/* Start dot */}
            <div className="absolute w-3 h-3 bg-gray-800 rounded-full top-0.5 -translate-x-1/2" style={{ left: toPercent(startMin) }} />
            {/* Stop dot */}
            <div className="absolute w-3 h-3 bg-gray-800 rounded-full top-0.5 -translate-x-1/2" style={{ left: toPercent(stopMin) }} />
            {/* Target line */}
            <div className="absolute h-full w-0.5 bg-white/80 top-0" style={{ left: toPercent(targetMin) }} />
          </div>
          <div className="flex mt-1 relative text-[10px] text-gray-400">
            {timeLabels.map((lbl, i) => (
              <span key={lbl} className="absolute -translate-x-1/2" style={{ left: `${(i / (timeLabels.length - 1)) * 100}%` }}>{lbl}</span>
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-gray-500 mt-5">
            <span>Check-in {t.startTimeLabel}</span>
            <span>Stop {t.stopTimeLabel}</span>
          </div>
        </div>

        {/* Clock start */}
        <div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Clock Start = The Latest Of</p>
          <div className="space-y-2">
            {t.clockStart.map((e, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${e.used ? 'bg-primary-600' : 'border border-gray-300'}`} />
                  <span className={e.used ? 'text-gray-900 font-medium' : 'text-gray-500'}>{e.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={e.time ? (e.used ? 'text-gray-800 font-medium' : 'text-gray-500') : 'text-gray-400 italic'}>
                    {e.time ?? 'not recorded'}
                  </span>
                  {e.used && (
                    <span className="bg-primary-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">used</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-600 italic leading-snug">
            {t.clockNote}
          </div>
        </div>

        {/* Clock stop */}
        <div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Clock Stop = The Earliest Of (Within November)</p>
          <div className="space-y-2">
            {t.clockStop.map((e, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${e.used ? 'bg-primary-600' : 'border border-gray-300'}`} />
                  <span className={e.used ? 'text-gray-900 font-medium' : 'text-gray-500'}>{e.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={e.time ? (e.used ? 'text-gray-800 font-medium' : 'text-gray-500') : 'text-gray-400 italic'}>
                    {e.time ?? 'not recorded'}
                  </span>
                  {e.used && (
                    <span className="bg-primary-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">used</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Orders on load */}
        <div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Orders On This Load</p>
          <div className="flex flex-wrap gap-1.5">
            {t.ordersOnLoad.map((o, i) => {
              const id = o.split(' ')[0]
              const note = o.includes('(') ? o.substring(o.indexOf('(')) : ''
              return (
                <span key={i}>
                  <button className="text-xs text-primary-600 hover:underline font-medium">{id}</button>
                  {note && <span className="text-xs text-gray-400"> {note}</span>}
                  {i < t.ordersOnLoad.length - 1 && <span className="text-gray-300 mx-0.5"> ·</span>}
                </span>
              )
            })}
          </div>
          <p className="text-[11px] text-gray-400 mt-2">Times in 146-El Paso local time.</p>
        </div>
      </div>
    </div>
  )
}

// ─── B2C Detail View (Figure 3) ───────────────────────────────────────────────
function DetailView({
  kpi, onBack, onOrderClick,
}: {
  kpi: KPICardData
  onBack: () => void
  onOrderClick: (id: string) => void
}) {
  const [selectedDay, setSelectedDay] = useState<number | null>(27)
  const [orderTab, setOrderTab] = useState<'all' | 'late' | 'ontime'>('late')
  const [search, setSearch] = useState('')

  const dayData = selectedDay !== null ? DAILY_DATA.find(d => d.day === selectedDay) : null
  const lateCount = dayData?.late ?? 1594
  const ontimeCount = dayData?.onTime ?? 556
  const totalCount = dayData?.total ?? 2150

  const displayOrders = useMemo(() => {
    let orders = B2C_ORDERS
    if (selectedDay !== null) orders = orders.filter(o => o.day === selectedDay || (selectedDay === 27 && o.day === 26))
    if (orderTab === 'late') orders = orders.filter(o => o.result === 'Late')
    if (orderTab === 'ontime') orders = orders.filter(o => o.result === 'On time')
    if (search) orders = orders.filter(o => o.id.toLowerCase().includes(search.toLowerCase()))
    return orders
  }, [selectedDay, orderTab, search])

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-primary-600 hover:underline mb-4">
        <ArrowLeft size={14} /> Monthly KPI
      </button>
      <p className="text-xs text-gray-400 mb-1">Monthly KPI / {kpi.title}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">{kpi.title}</h1>

      {/* Summary card */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <div className="flex items-center gap-4 mb-2">
          <span className="text-4xl font-bold text-gray-900">{fmtPct(kpi.percentage, kpi.target)}</span>
          {kpi.target !== null && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              kpi.percentage >= kpi.target ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-600 border border-red-200'
            }`}>
              {kpi.percentage >= kpi.target ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
              {kpi.percentage >= kpi.target ? 'Met' : 'Below target'}
            </span>
          )}
          {kpi.target && <span className="text-sm text-gray-500">Target ≥ {kpi.target}%</span>}
        </div>
        <p className="text-sm text-gray-600">{kpi.desc}</p>

        {/* How it's calculated */}
        <div className="flex flex-wrap gap-2 mt-3">
          {['Small parcel B2C orders','Received before 11:00 → ship the same day','11:00 or later → next day','Weekends & US federal holidays roll to the next business day','On time = shipped by 23:59:59 on the promised day'].map((tag, i) => (
            <span key={i} className="bg-gray-100 text-gray-600 text-[11px] px-2.5 py-1 rounded-full">{tag}</span>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">How it's calculated</p>
      </div>

      {/* Chart */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-900">Orders per day</h3>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-gray-400 inline-block" /> On time</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-500 inline-block" /> Late</span>
            <span className="text-primary-600 cursor-pointer">Click a day to filter the list</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={DAILY_DATA} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
            onClick={(d) => { if (d?.activeLabel) setSelectedDay(Number(d.activeLabel)) }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              content={({ active, payload, label }) => active && payload ? (
                <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                  <p className="font-semibold text-gray-800 mb-1">Nov {label}</p>
                  <p className="text-red-600">Late: {payload[1]?.value}</p>
                  <p className="text-gray-600">On time: {payload[0]?.value}</p>
                </div>
              ) : null}
            />
            <Bar dataKey="onTime" stackId="a" fill="#9ca3af">
              {DAILY_DATA.map((_, i) => <Cell key={i} fill={DAILY_DATA[i].day === selectedDay ? '#6b7280' : '#d1d5db'} />)}
            </Bar>
            <Bar dataKey="late" stackId="a" fill="#ef4444">
              {DAILY_DATA.map((_, i) => <Cell key={i} fill={DAILY_DATA[i].day === selectedDay ? '#dc2626' : '#fca5a5'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-[11px] text-gray-400 mt-1 text-center">Nov 2026 – operational day (orders received before 11:00 count for the same day)</p>
      </div>

      {/* Order list */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {/* Tabs + search + download */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 flex-wrap">
          <div className="flex items-center gap-1">
            {([
              { key: 'all', label: `All ${totalCount.toLocaleString()}` },
              { key: 'late', label: `Late ${lateCount.toLocaleString()}`, color: 'bg-violet-100 text-violet-700' },
              { key: 'ontime', label: `On time ${ontimeCount.toLocaleString()}` },
            ] as { key: 'all' | 'late' | 'ontime'; label: string; color?: string }[]).map(tab => (
              <button key={tab.key} onClick={() => setOrderTab(tab.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  orderTab === tab.key
                    ? (tab.key === 'late' ? 'bg-violet-100 text-violet-700' : 'bg-primary-100 text-primary-700')
                    : 'text-gray-600 hover:bg-gray-100'
                }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {selectedDay && (
            <span className="flex items-center gap-1.5 bg-violet-100 text-violet-700 text-xs px-2.5 py-1 rounded-full font-medium">
              Day: Nov {selectedDay}
              <button onClick={() => setSelectedDay(null)} className="hover:text-violet-900"><X size={11} /></button>
            </span>
          )}

          <div className="relative flex-1 min-w-[200px]">
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search order, PO, tracking..."
              className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-primary-400" />
          </div>

          <button className="flex items-center gap-1.5 ml-auto px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <Download size={12} /> Download Excel
          </button>
        </div>

        {/* Table */}
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {['Order','Received','Promised day','Deadline','Shipped','Late by','Result','Order status',''].map(h => (
                <th key={h} className="text-left py-2.5 px-4 font-semibold text-gray-500 uppercase tracking-wider text-[10px] whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {displayOrders.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-10 text-gray-400">No orders for this filter</td></tr>
            ) : displayOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => onOrderClick(order.id)}>
                <td className="py-2.5 px-4 text-primary-600 font-medium">{order.id}</td>
                <td className="py-2.5 px-4 text-gray-600">{order.received}</td>
                <td className="py-2.5 px-4 text-gray-600">{order.promisedDay}</td>
                <td className="py-2.5 px-4 text-gray-600">{order.deadline}</td>
                <td className="py-2.5 px-4 text-gray-600">{order.shipped}</td>
                <td className="py-2.5 px-4 text-gray-600">{order.lateBy}</td>
                <td className="py-2.5 px-4">
                  {order.result === 'Late'
                    ? <span className="flex items-center gap-1 text-red-600 font-medium"><XCircle size={12} /> Late</span>
                    : <span className="flex items-center gap-1 text-green-600 font-medium"><CheckCircle2 size={12} /> On time</span>
                  }
                </td>
                <td className="py-2.5 px-4 text-gray-500">{order.status}</td>
                <td className="py-2.5 px-4 text-gray-300">›</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
          Rows 1–{Math.min(7, displayOrders.length)} of {displayOrders.length} · sorted by received time
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function MonthlyKPI() {
  const [customerKey, setCustomerKey] = useState<CustomerKey>('ember')
  const [facility, setFacility] = useState('Valley View')
  const [month, setMonth] = useState('November 2026')
  const [view, setView] = useState<ViewMode>('overview')
  const [activeKPI, setActiveKPI] = useState<KPICardData | null>(null)
  const [timelineOpen, setTimelineOpen] = useState(false)
  const [timelineEntry, setTimelineEntry] = useState<string>('ET-95595')

  const isEmber = customerKey === 'ember'
  const isTCL   = customerKey === 'tcl'

  const customerName = isEmber ? 'Ember Technologies' : 'TCL North America'
  const subtitle     = isEmber ? 'Ember Technologies · Valley View' : 'TCL North America · 3 facilities'

  // Lock banner
  const isLocked     = true
  const reportDate   = isEmber ? 'Dec 5, 2026' : 'Dec 1, 2026'
  const asOfTime     = '14:32' // used for unlocked current month

  function handleViewDetail(kpi: KPICardData) {
    setActiveKPI(kpi)
    setView('detail')
  }

  function handleOrderClick(orderId: string) {
    setTimelineEntry(orderId)
    setTimelineOpen(true)
  }

  function handleEntryClick(entryId: string) {
    setTimelineEntry(entryId)
    setTimelineOpen(true)
  }

  // ── Overview ────────────────────────────────────────────────────────────────
  if (view === 'detail' && activeKPI) {
    return (
      <div className="relative">
        <div className="sticky top-0 bg-white z-20 border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div>
            <span className="text-xs text-primary-600 font-medium">Monthly KPI</span>
            <span className="text-xs text-gray-400 mx-1.5">/</span>
            <span className="text-xs text-gray-500">{activeKPI.title}</span>
          </div>
          <FilterBar customer={customerName} facility={facility} month={month}
            onCustomer={() => {}} onFacility={() => {}} onMonth={() => {}} />
        </div>
        <DetailView kpi={activeKPI} onBack={() => setView('overview')} onOrderClick={handleOrderClick} />
        {timelineOpen && (
          <TimelinePanel entryId={timelineEntry} onClose={() => setTimelineOpen(false)} />
        )}
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monthly KPI</h1>
          <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
        </div>
        <FilterBar customer={customerName} facility={facility} month={month}
          onCustomer={() => {}} onFacility={() => {}} onMonth={() => {}}
          isMulti={isTCL} />
      </div>

      {/* Customer switcher chips */}
      <div className="flex items-center gap-2 mb-4">
        {(['ember', 'tcl'] as CustomerKey[]).map(k => (
          <button key={k} onClick={() => {
            setCustomerKey(k)
            setFacility(k === 'ember' ? 'Valley View' : 'All facilities (3)')
          }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              customerKey === k ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {k === 'ember' ? 'Ember Technologies' : 'TCL North America'}
          </button>
        ))}
      </div>

      {/* Lock / as-of banner */}
      <div className="flex items-center gap-4 mb-5">
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
          <Lock size={13} className="shrink-0" />
          {isLocked
            ? `Report sent ${reportDate} — numbers are locked`
            : `Numbers as of ${asOfTime} — report not yet sent`}
        </div>
        <span className="text-xs text-gray-500 flex items-center gap-1.5">
          <Clock size={12} />
          {isTCL
            ? 'Each facility uses its own local time · No targets set for this customer'
            : 'Times shown in warehouse local time (Pacific)'}
        </span>
      </div>

      {/* ── Ember view: 3 cards ── */}
      {isEmber && (
        <div className="grid grid-cols-3 gap-5">
          {EMBER_KPIS.map(kpi => (
            <KPICard key={kpi.id} kpi={kpi} onViewDetail={() => handleViewDetail(kpi)} />
          ))}
        </div>
      )}

      {/* ── TCL view: multi-facility table ── */}
      {isTCL && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-500 w-56">KPI</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-500 w-64">Measure</th>
                  <th className="text-center py-3 px-3 font-semibold text-gray-700 border-l border-gray-200" colSpan={2}>146-El Paso</th>
                  <th className="text-center py-3 px-3 font-semibold text-gray-700 border-l border-gray-200" colSpan={2}>Seabrook</th>
                  <th className="text-center py-3 px-3 font-semibold text-gray-700 border-l border-gray-200" colSpan={2}>
                    <span>Cesanek</span>
                    <span className="block text-[10px] font-normal text-gray-400">No activity in November</span>
                  </th>
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="py-2 px-4" /><th className="py-2 px-4" />
                  {['Count','Share','Count','Share','Count','Share'].map((h, i) => (
                    <th key={i} className={`py-2 px-3 text-[10px] font-semibold text-gray-500 text-center ${i % 2 === 0 ? 'border-l border-gray-200' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TCL_KPIS.map((group, gi) => (
                  group.rows.map((row, ri) => (
                    <tr key={`${gi}-${ri}`} className="border-b border-gray-100 hover:bg-gray-50">
                      {ri === 0 && (
                        <td rowSpan={group.rows.length} className="py-3 px-4 font-semibold text-gray-800 align-top border-r border-gray-100">
                          {group.title}
                        </td>
                      )}
                      <td className="py-2.5 px-4 text-gray-600">{row.measure}</td>
                      {/* El Paso */}
                      <td className="py-2.5 px-3 text-center border-l border-gray-100">
                        {row.elPaso.count === null ? '—' : row.elPaso.isDerived ? (
                          <span className="text-gray-700">{fmtNum(row.elPaso.count, true)}</span>
                        ) : row.elPaso.clickable ? (
                          <button onClick={() => handleEntryClick('ET-95595')}
                            className="text-primary-600 hover:underline font-medium">
                            {fmtNum(row.elPaso.count, row.elPaso.isDecimal)}
                          </button>
                        ) : (
                          <span className="text-gray-700">{fmtNum(row.elPaso.count, row.elPaso.isDecimal)}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center text-gray-500">
                        {row.elPaso.share !== null ? `${row.elPaso.share.toFixed(1)}%` : ''}
                      </td>
                      {/* Seabrook */}
                      <td className="py-2.5 px-3 text-center border-l border-gray-100">
                        {row.seabrook.count === null ? '—' : row.seabrook.clickable ? (
                          <button onClick={() => handleEntryClick('ET-95595')}
                            className="text-primary-600 hover:underline font-medium">
                            {fmtNum(row.seabrook.count, row.seabrook.isDecimal)}
                          </button>
                        ) : (
                          <span className="text-gray-700">{fmtNum(row.seabrook.count, row.seabrook.isDecimal)}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center text-gray-500">
                        {row.seabrook.share !== null ? `${row.seabrook.share.toFixed(1)}%` : (row.seabrook.count === 0 && row.seabrook.isDerived) ? '—' : ''}
                      </td>
                      {/* Cesanek */}
                      <td className="py-2.5 px-3 text-center border-l border-gray-100 text-gray-400">
                        {row.cesanek.count === null ? '—' : fmtNum(row.cesanek.count, row.cesanek.isDecimal)}
                      </td>
                      <td className="py-2.5 px-3 text-center text-gray-400">—</td>
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Timeline panel */}
      {timelineOpen && (
        <TimelinePanel entryId={timelineEntry} onClose={() => setTimelineOpen(false)} />
      )}
    </div>
  )
}
