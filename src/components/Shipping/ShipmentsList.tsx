import { useState, useRef } from 'react'
import {
  Search, Download, Filter, SlidersHorizontal,
  X, MapPin, Truck, CheckCircle2, UploadCloud, Maximize2,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
type ShipType = 'ltl' | 'parcel'
type ViewMode = 'table' | 'card'

interface Shipment {
  id: string
  customer: string
  pu: string
  pro: string
  po: string
  origin: string
  pickupDate: string
  destination: string
  deliveryDate: string
  status: string
  service: string
  shipmentRef: string
  totalWeight: string
  deliverTo: string
}

// ─── Status tabs ──────────────────────────────────────────────────────────────
const STATUS_TABS = [
  { key: 'all',               label: 'All',               count: 23567 },
  { key: 'new',               label: 'New',               count: 9896  },
  { key: 'pickup-dispatched', label: 'Pickup Dispatched', count: 4448  },
  { key: 'pickup-completed',  label: 'Pickup Completed',  count: 2199  },
  { key: 'in-transit',        label: 'In Transit',        count: 2276  },
  { key: 'ofd',               label: 'OFD',               count: 3530  },
  { key: 'delivered',         label: 'Delivered',         count: 1218  },
]

// ─── Mock data — LTL ─────────────────────────────────────────────────────────
const LTL_DATA: Shipment[] = [
  { id:'l1',  customer:'SAMUN00',  pu:'DO00337537', pro:'19090466',   po:'',         origin:'ONTARIO, CA',       pickupDate:'08/24/2026', destination:'SPARKS, NV',       deliveryDate:'-',          status:'New',               service:'LTL Shipment', shipmentRef:'401 52', totalWeight:'—',    deliverTo:'CHAMPION POWER EQUIPMENT TN WAREHOUSE 7418 FIREWOOD AVE, LOS ANGELES, CA 20305' },
  { id:'l2',  customer:'SAMUN00',  pu:'DO00337513', pro:'19084022',   po:'',         origin:'ONTARIO, CA',       pickupDate:'08/19/2026', destination:'FRENCH CAMP, CA',  deliveryDate:'-',          status:'New',               service:'LTL Shipment', shipmentRef:'',       totalWeight:'—',    deliverTo:'FRESNO WAREHOUSE, 3310 N MAPLE AVE, FRESNO, CA 93726' },
  { id:'l3',  customer:'SAMUN00',  pu:'DO00337475', pro:'19080814',   po:'',         origin:'HOUSTON, TX',       pickupDate:'08/19/2026', destination:'COPPELL, TX',      deliveryDate:'-',          status:'New',               service:'LTL Shipment', shipmentRef:'',       totalWeight:'—',    deliverTo:'COPPELL DC, 100 GATEWAY DR, COPPELL, TX 75019' },
  { id:'l4',  customer:'SAMUN00',  pu:'DO00337473', pro:'19080271',   po:'',         origin:'VISTA, CA',         pickupDate:'08/19/2026', destination:'FULLERTON, CA',    deliveryDate:'-',          status:'New',               service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'FULLERTON DIST CTR, 1550 E ORANGETHORPE AVE, FULLERTON CA 92831' },
  { id:'l5',  customer:'SAMUN00',  pu:'DO00337431', pro:'19080372',   po:'',         origin:'FULLERTON, CA',     pickupDate:'08/21/2026', destination:'ONTARIO, CA',      deliveryDate:'-',          status:'New',               service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'ONTARIO CROSSDOCK, 3200 E GUASTI RD, ONTARIO CA 91761' },
  { id:'l6',  customer:'MOITCE01', pu:'DO00066240', pro:'',           po:'',         origin:'WEST CHICAGO, IL',  pickupDate:'07/10/2026', destination:'FONTANA, CA',      deliveryDate:'-',          status:'Linehaul',          service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'FONTANA DC, 5690 INDUSTRIAL PKWY, FONTANA CA 92336' },
  { id:'l7',  customer:'MOITCE01', pu:'DO00066237', pro:'',           po:'',         origin:'WEST CHICAGO, IL',  pickupDate:'07/08/2026', destination:'FONTANA, CA',      deliveryDate:'-',          status:'Pending Delivery',  service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'FONTANA DC, 5690 INDUSTRIAL PKWY, FONTANA CA 92336' },
  { id:'l8',  customer:'MOITCE01', pu:'DO00066234', pro:'',           po:'',         origin:'WEST CHICAGO, IL',  pickupDate:'07/05/2026', destination:'LOS ANGELES, CA',  deliveryDate:'07/15/2026', status:'Pickup Dispatched', service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'LA DIST CENTER, 1300 S FIGUEROA ST, LOS ANGELES CA 90015' },
  { id:'l9',  customer:'MOITCE01', pu:'DO00066233', pro:'ULX0005271', po:'PO-77821', origin:'CHICAGO, IL',       pickupDate:'07/03/2026', destination:'PHOENIX, AZ',      deliveryDate:'07/12/2026', status:'In Transit',        service:'LTL Shipment', shipmentRef:'401 52', totalWeight:'185 lbs',deliverTo:'CHAMPION POWER EQUIPMENT TN WAREHOUSE 7418 FIREWOOD AVE, LOS ANGELES, CA 20305' },
  { id:'l10', customer:'SAMUN00',  pu:'DO00337420', pro:'19080190',   po:'',         origin:'ONTARIO, CA',       pickupDate:'08/22/2026', destination:'SPARKS, NV',       deliveryDate:'08/27/2026', status:'Delivered',         service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'SPARKS WAREHOUSE, 150 FREEPORT BLVD, SPARKS NV 89431' },
  { id:'l11', customer:'SAMUN00',  pu:'DO00337400', pro:'19077500',   po:'',         origin:'CHICAGO, IL',       pickupDate:'08/18/2026', destination:'MIAMI, FL',        deliveryDate:'-',          status:'Out For Delivery',  service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'MIAMI DC, 8750 NW 36TH ST, MIAMI FL 33166' },
  { id:'l12', customer:'MOITCE01', pu:'DO00066238', pro:'',           po:'',         origin:'WEST CHICAGO, IL',  pickupDate:'07/01/2026', destination:'FONTANA, CA',      deliveryDate:'07/08/2026', status:'Delivered',         service:'LTL Shipment', shipmentRef:'',       totalWeight:'— lbs',deliverTo:'FONTANA DC, 5690 INDUSTRIAL PKWY, FONTANA CA 92336' },
]

const PARCEL_DATA: Shipment[] = [
  { id:'p1', customer:'NELSCY01', pu:'DO00038585', pro:'', po:'', origin:'BEVERLY HILLS, CA', pickupDate:'08/10/2026', destination:'LAS VEGAS, NV', deliveryDate:'-',          status:'New',        service:'Small Parcel', shipmentRef:'', totalWeight:'2 lbs', deliverTo:'LAS VEGAS STORE, 3200 S LAS VEGAS BLVD, LAS VEGAS NV 89109' },
  { id:'p2', customer:'NELSCY01', pu:'DO00038539', pro:'', po:'', origin:'HOUSTON, TX',        pickupDate:'08/08/2026', destination:'HOUSTON, TX',   deliveryDate:'-',          status:'New',        service:'Small Parcel', shipmentRef:'', totalWeight:'1 lbs', deliverTo:'HOUSTON STORE, 1000 MAIN ST, HOUSTON TX 77002' },
  { id:'p3', customer:'NELSCY01', pu:'DO00038512', pro:'', po:'', origin:'HOUSTON, TX',        pickupDate:'08/06/2026', destination:'HOUSTON, TX',   deliveryDate:'-',          status:'New',        service:'Small Parcel', shipmentRef:'', totalWeight:'3 lbs', deliverTo:'HOUSTON STORE, 1000 MAIN ST, HOUSTON TX 77002' },
  { id:'p4', customer:'NELSCY01', pu:'DO00038409', pro:'', po:'', origin:'BEVERLY HILLS, CA', pickupDate:'08/03/2026', destination:'LAS VEGAS, NV', deliveryDate:'08/12/2026', status:'Delivered',  service:'Small Parcel', shipmentRef:'', totalWeight:'2 lbs', deliverTo:'LAS VEGAS STORE, 3200 S LAS VEGAS BLVD, LAS VEGAS NV 89109' },
  { id:'p5', customer:'NELSCY01', pu:'DO00037807', pro:'', po:'', origin:'HOUSTON, TX',        pickupDate:'07/28/2026', destination:'HOUSTON, TX',   deliveryDate:'-',          status:'In Transit', service:'Small Parcel', shipmentRef:'', totalWeight:'4 lbs', deliverTo:'HOUSTON STORE, 1000 MAIN ST, HOUSTON TX 77002' },
]

// ─── Tracking steps ───────────────────────────────────────────────────────────
const TRACKING_STEPS = ['New', 'Pickup\nDispatched', 'Pickup\nCompleted', 'In Transit', 'Out for\nDelivery', 'Delivered']

function getStepIndex(status: string): number {
  const s = (status || '').toLowerCase()
  if (s === 'delivered')                                                   return 5
  if (s === 'out for delivery' || s === 'ofd' || s.includes('pending'))   return 4
  if (s === 'in transit' || s === 'unloaded' || s === 'linehaul')         return 3
  if (s.includes('pickup') && s.includes('compl'))                        return 2
  if (s.includes('pickup'))                                                return 1
  return 0
}

function statusColor(status: string): string {
  if (!status) return 'text-gray-400'
  const s = status.toLowerCase()
  if (s === 'delivered')                                                  return 'text-emerald-600'
  if (s === 'in transit' || s === 'linehaul')                            return 'text-blue-600'
  if (s.includes('pending') || s === 'ofd' || s === 'out for delivery') return 'text-orange-500'
  if (s.includes('pickup'))                                              return 'text-indigo-600'
  if (s === 'new')                                                       return 'text-violet-600'
  return 'text-primary-600'
}

function statusMatch(status: string, tabKey: string): boolean {
  if (tabKey === 'all') return true
  const s = status.toLowerCase()
  if (tabKey === 'new')               return s === 'new'
  if (tabKey === 'pickup-dispatched') return s.includes('pickup') && !s.includes('compl')
  if (tabKey === 'pickup-completed')  return s.includes('pickup') && s.includes('compl')
  if (tabKey === 'in-transit')        return s === 'in transit' || s === 'linehaul'
  if (tabKey === 'ofd')               return s === 'out for delivery' || s === 'ofd' || s.includes('pending')
  if (tabKey === 'delivered')         return s === 'delivered'
  return false
}

// ─── Activity items ───────────────────────────────────────────────────────────
function getActivity(stepIdx: number, row: Shipment) {
  const items: { icon: string; label: string; detail: string }[] = []
  if (stepIdx >= 2) items.push({ icon:'ok', label:'Pickup Completed', detail:`Driver pickup complete; departed pickup location · Nov 26, ${new Date().getFullYear()} 11:13 PM` })
  if (stepIdx >= 1) items.push({ icon:'ok', label:'Pickup Dispatched', detail:`Pickup dispatched · Nov 26, ${new Date().getFullYear()} 11:13 PM` })
  items.push({ icon:'dot', label:'Order Created', detail:`Shipment order created · ${row.pickupDate} 08:00` })
  return items
}

// ─── Map placeholder (SVG-based US outline route) ────────────────────────────
function MapPlaceholder({ origin, destination, stepIdx }: { origin: string; destination: string; stepIdx: number }) {
  // Simple gradient rect as map stand-in with SVG route arrow
  return (
    <div className="bg-blue-50 rounded-lg overflow-hidden relative" style={{ height: 160 }}>
      {/* Fake map tiles */}
      <svg width="100%" height="100%" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" className="opacity-60">
        <rect width="320" height="160" fill="#e8f0fe" />
        {/* Grid lines */}
        {[0,40,80,120,160].map(y => <line key={`h${y}`} x1="0" y1={y} x2="320" y2={y} stroke="#c5cfe8" strokeWidth="0.5"/>)}
        {[0,53,106,160,213,266,320].map(x => <line key={`v${x}`} x1={x} y1="0" x2={x} y2="160" stroke="#c5cfe8" strokeWidth="0.5"/>)}
        {/* Rough US landmass shape */}
        <path d="M30,40 L60,30 L100,25 L140,28 L180,22 L220,28 L260,30 L290,38 L295,55 L280,65 L290,80 L285,100 L270,110 L260,130 L240,138 L200,135 L170,128 L150,135 L130,130 L100,125 L80,115 L50,110 L30,100 L20,80 L25,60 Z" fill="#d4e3fa" stroke="#b0c4e8" strokeWidth="1"/>
        {/* Route line */}
        <line x1="80" y1="90" x2="240" y2="70" stroke="#7c3aed" strokeWidth="2" strokeDasharray="6 3"/>
        {/* Origin pin */}
        <circle cx="80" cy="90" r="6" fill="#1f2937"/>
        <circle cx="80" cy="90" r="3" fill="white"/>
        {/* Destination pin */}
        <circle cx="240" cy="70" r="6" fill="#ef4444"/>
        <circle cx="240" cy="70" r="3" fill="white"/>
        {/* Truck icon on route */}
        <text x="155" y="76" fontSize="10" textAnchor="middle" fill="#7c3aed">🚚</text>
      </svg>
      {/* Labels */}
      <div className="absolute bottom-2 left-2 right-2 flex justify-between">
        <span className="text-[10px] font-medium text-gray-700 bg-white/80 px-1.5 py-0.5 rounded shadow-sm">{origin.split(',')[0]}</span>
        <span className="text-[10px] font-medium text-gray-700 bg-white/80 px-1.5 py-0.5 rounded shadow-sm">{destination.split(',')[0]}</span>
      </div>
      <button className="absolute top-1.5 right-1.5 p-1 bg-white/80 rounded hover:bg-white shadow-sm">
        <Maximize2 size={10} className="text-gray-500" />
      </button>
    </div>
  )
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────
function TrackingDetailPanel({ row, onClose }: { row: Shipment; onClose: () => void }) {
  const stepIdx = getStepIndex(row.status)
  const activity = getActivity(stepIdx, row)

  return (
    <div className="w-[340px] shrink-0 border-l border-gray-200 bg-white overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 sticky top-0 bg-white z-10">
        <div>
          <p className="text-sm font-bold text-gray-900">PU: {row.pu}</p>
          {row.pro && <p className="text-xs text-gray-400 mt-0.5">PRO: {row.pro}</p>}
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex mb-1.5 gap-px">
          {TRACKING_STEPS.map((_, i) => (
            <div key={i} className={[
              'flex-1 h-1.5',
              i === 0 ? 'rounded-l-full' : '',
              i === TRACKING_STEPS.length - 1 ? 'rounded-r-full' : '',
              i <= stepIdx ? 'bg-primary-500' : 'bg-gray-200',
            ].join(' ')} />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          {TRACKING_STEPS.map((s, i) => (
            <span key={i} className={`text-[8px] font-medium text-center leading-tight whitespace-pre-line w-10 ${i <= stepIdx ? 'text-primary-600' : 'text-gray-400'}`}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="px-4 pb-3">
        <MapPlaceholder origin={row.origin} destination={row.destination} stepIdx={stepIdx} />
      </div>

      {/* Quick info row */}
      <div className="px-4 pb-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs border-b border-gray-100">
        <div>
          <p className="text-gray-400 text-[10px]">Status</p>
          <p className={`font-semibold ${statusColor(row.status)}`}>{row.status}</p>
        </div>
        <div>
          <p className="text-gray-400 text-[10px]">Origin</p>
          <p className="font-medium text-gray-700">{row.origin}</p>
        </div>
        <div>
          <p className="text-gray-400 text-[10px]">Destination</p>
          <p className="font-medium text-gray-700">{row.destination}</p>
        </div>
        {row.deliveryDate && row.deliveryDate !== '-' && (
          <div>
            <p className="text-gray-400 text-[10px]">Scheduled Delivery</p>
            <p className="font-medium text-gray-700">{row.deliveryDate}</p>
          </div>
        )}
      </div>

      {/* Shipment Active / Activity */}
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-bold text-gray-900 mb-3">Shipment Active</p>
        <div className="space-y-3">
          {activity.map((item, i) => (
            <div key={i} className="flex gap-2.5">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${item.icon === 'ok' ? 'bg-green-100' : 'bg-blue-100'}`}>
                {item.icon === 'ok'
                  ? <CheckCircle2 size={11} className="text-green-600" />
                  : <MapPin size={11} className="text-blue-500" />}
              </div>
              <div>
                <p className="text-xs font-medium text-gray-800">{item.label}</p>
                <p className="text-[11px] text-gray-400 leading-snug mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Details */}
      <div className="px-4 py-3">
        <p className="text-xs font-bold text-gray-900 mb-3">Order Details</p>
        <div className="space-y-2 text-xs">
          {[
            { label: 'Service',           value: row.service || 'LTL Shipment' },
            { label: 'Shipment Reference',value: row.shipmentRef || '—' },
            { label: 'PO',                value: row.po || '—' },
            { label: 'Reference',         value: row.pro || '—' },
            { label: 'Total Weight',      value: row.totalWeight || '—' },
            { label: 'Deliver To',        value: row.deliverTo || '—' },
          ].map(f => (
            <div key={f.label} className="flex gap-2">
              <span className="text-gray-400 w-32 shrink-0">{f.label}</span>
              <span className="text-gray-700 font-medium">{f.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Batch Import Modal ───────────────────────────────────────────────────────
function BatchImportModal({ onClose }: { onClose: () => void }) {
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-gray-900">Batch Import</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={15} /></button>
        </div>

        {/* Step 1 */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-gray-700 mb-2">Step 1. Download template</p>
          <button className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-sm text-gray-700 font-medium rounded-lg transition-colors">
            Download Batch Import Template (50KB)
          </button>
        </div>

        {/* Step 2 */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Step 2. Fill out and upload file</p>
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => {
              e.preventDefault(); setDragging(false)
              const f = e.dataTransfer.files[0]
              if (f) setFileName(f.name)
            }}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl py-10 px-6 text-center cursor-pointer transition-colors ${dragging ? 'border-primary-400 bg-primary-50' : 'border-violet-300 bg-violet-50/30 hover:bg-violet-50'}`}
          >
            <input ref={fileRef} type="file" className="hidden" accept=".xlsx,.csv"
              onChange={e => { if (e.target.files?.[0]) setFileName(e.target.files[0].name) }} />
            {fileName ? (
              <p className="text-sm font-medium text-primary-700">{fileName}</p>
            ) : (
              <>
                <p className="text-sm text-gray-600">Drop files here or <span className="text-primary-600 underline font-medium">click</span> to upload</p>
                <p className="text-xs text-gray-400 mt-1">Support for a single or bulk upload.</p>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600">
            Cancel
          </button>
          <button className="px-4 py-2 text-sm bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50"
            disabled={!fileName}>
            Batch Import
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Map Card (Card View per-item) ───────────────────────────────────────────
function ShipmentMapCard({ s, selected, onClick }: { s: Shipment; selected: boolean; onClick: () => void }) {
  const stepIdx = getStepIndex(s.status)
  return (
    <div
      onClick={onClick}
      className={`bg-white border rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-md ${selected ? 'border-primary-400 ring-1 ring-primary-200' : 'border-gray-200'}`}
    >
      {/* Map */}
      <MapPlaceholder origin={s.origin} destination={s.destination} stepIdx={stepIdx} />
      {/* Info footer */}
      <div className="px-3 py-2.5">
        <div className="flex items-start justify-between mb-1">
          <div>
            <p className="text-xs font-bold text-gray-800 font-mono">{s.pu}</p>
            {s.pro && <p className="text-[10px] text-gray-400 font-mono">{s.pro}</p>}
          </div>
          <span className={`text-[10px] font-semibold ${statusColor(s.status)}`}>{s.status}</span>
        </div>
        <div className="flex justify-between text-[10px] text-gray-500 mt-1">
          <span>{s.origin}</span>
          <span className="text-gray-300 mx-1">→</span>
          <span>{s.destination}</span>
        </div>
        <p className="text-[10px] text-gray-400 mt-0.5">{s.customer}</p>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ShipmentsList() {
  const [shipType, setShipType]       = useState<ShipType>('ltl')
  const [activeTab, setActiveTab]     = useState('all')
  const [viewMode, setViewMode]       = useState<ViewMode>('table')
  const [search, setSearch]           = useState('')
  const [selectedRow, setSelectedRow] = useState<Shipment | null>(null)
  const [showBatchImport, setShowBatchImport] = useState(false)

  const allRows = shipType === 'ltl' ? LTL_DATA : PARCEL_DATA

  const filtered = allRows.filter(r => {
    if (!statusMatch(r.status, activeTab)) return false
    if (search && !r.pu.toLowerCase().includes(search.toLowerCase())
               && !r.pro.toLowerCase().includes(search.toLowerCase())
               && !r.customer.toLowerCase().includes(search.toLowerCase())
               && !r.po.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const handleTabChange   = (key: string) => { setActiveTab(key); setSelectedRow(null) }
  const handleTypeChange  = (t: ShipType) => { setShipType(t); setActiveTab('all'); setSelectedRow(null) }

  return (
    <div className="p-6">
      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Domestic Tracking</h1>
      </div>

      {/* ── Ship type pills ── */}
      <div className="flex items-center gap-2 mb-4">
        {(['ltl','parcel'] as ShipType[]).map(t => (
          <button key={t} onClick={() => handleTypeChange(t)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              shipType === t ? 'bg-primary-50 border-primary-300 text-primary-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
            }`}>
            {t === 'ltl' ? <><Truck size={14} /> LTL Shipment</> : <><UploadCloud size={14} /> Small Parcel</>}
          </button>
        ))}
      </div>

      {/* ── Status pill bar ── */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {STATUS_TABS.map(tab => (
          <button key={tab.key} onClick={() => handleTabChange(tab.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-primary-600 text-white border-primary-600'
                : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
            }`}>
            {tab.label} <span className="ml-0.5 opacity-80">{tab.count.toLocaleString()}</span>
          </button>
        ))}
      </div>

      {/* ── Search row ── */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <div className="flex-1 relative min-w-[220px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search up to 20 Tracking IDs (PRO, PU, PO)"
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-primary-400" />
        </div>
        <select className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-600 focus:outline-none focus:border-primary-400">
          <option>All</option><option>New</option><option>In Transit</option><option>Delivered</option>
        </select>
        <div className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-400 cursor-pointer hover:border-gray-300 min-w-[160px]">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          Pick a date range
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
          <Filter size={14} /> Filter
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          <Search size={14} /> Search
        </button>
      </div>

      {/* ── View toggle + action buttons ── */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg">
          <button onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              viewMode === 'table' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'
            }`}>
            ⊞ Table View
          </button>
          <button onClick={() => setViewMode('card')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              viewMode === 'card' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'
            }`}>
            ⊟ Card View
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <Download size={12} /> Download
          </button>
          <button onClick={() => setShowBatchImport(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <UploadCloud size={12} /> Batch Import
          </button>
        </div>
      </div>

      {/* ── Table View ── */}
      {viewMode === 'table' && (
        <div className="flex gap-0 rounded-xl overflow-hidden border border-gray-200">
          {/* Table */}
          <div className={`bg-white overflow-hidden ${selectedRow ? 'flex-1 min-w-0' : 'w-full'}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="w-9 px-3 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </th>
                    {['Pro', 'PU #', 'PO #', 'Status', 'Origin', 'Destination', 'Scheduled Delivery', 'Customer'].map(h => (
                      <th key={h} className="px-3 py-3 text-left font-semibold text-gray-500 uppercase tracking-wide text-[10px] whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-14 text-center text-gray-400 text-sm">No shipments found</td></tr>
                  ) : filtered.map(s => (
                    <tr key={s.id}
                      onClick={() => setSelectedRow(selectedRow?.id === s.id ? null : s)}
                      className={`border-b border-gray-50 cursor-pointer transition-colors ${selectedRow?.id === s.id ? 'bg-primary-50/60' : 'hover:bg-gray-50'}`}>
                      <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                        <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                      </td>
                      <td className="px-3 py-3 text-gray-500 font-mono">{s.pro || ''}</td>
                      <td className="px-3 py-3 text-gray-700 font-mono">{s.pu}</td>
                      <td className="px-3 py-3 text-gray-400">{s.po || ''}</td>
                      <td className="px-3 py-3">
                        <span className={`font-medium ${statusColor(s.status)}`}>{s.status}</span>
                      </td>
                      <td className="px-3 py-3 text-gray-700">{s.origin}</td>
                      <td className="px-3 py-3 text-gray-700">{s.destination}</td>
                      <td className="px-3 py-3 text-gray-500">{s.deliveryDate !== '-' ? s.deliveryDate : ''}</td>
                      <td className="px-3 py-3 text-gray-700">{s.customer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-xs text-gray-500">
              <span>0 of {filtered.length} row(s) selected</span>
              <div className="flex items-center gap-3">
                <span>Rows per page: <select className="border-none outline-none bg-transparent font-medium text-gray-700 ml-1"><option>10</option><option>20</option><option>50</option></select></span>
                <span>Page 1 of {Math.max(1, Math.ceil(filtered.length / 10))}</span>
                <div className="flex items-center gap-1">
                  {['«','‹','›','»'].map(a => (
                    <button key={a} className="w-6 h-6 rounded border border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-400 text-[11px]">{a}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Detail panel */}
          {selectedRow && <TrackingDetailPanel row={selectedRow} onClose={() => setSelectedRow(null)} />}
        </div>
      )}

      {/* ── Card View ── */}
      {viewMode === 'card' && (
        <div className="flex gap-0 rounded-xl overflow-hidden border border-gray-200">
          {/* Grid */}
          <div className={`bg-white p-4 ${selectedRow ? 'flex-1 min-w-0' : 'w-full'}`}>
            {filtered.length === 0 ? (
              <p className="text-center text-gray-400 py-14 text-sm">No shipments found</p>
            ) : (
              <div className={`grid gap-4 ${selectedRow ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {filtered.map(s => (
                  <ShipmentMapCard
                    key={s.id}
                    s={s}
                    selected={selectedRow?.id === s.id}
                    onClick={() => setSelectedRow(selectedRow?.id === s.id ? null : s)}
                  />
                ))}
              </div>
            )}
          </div>
          {/* Detail panel */}
          {selectedRow && <TrackingDetailPanel row={selectedRow} onClose={() => setSelectedRow(null)} />}
        </div>
      )}

      {/* Batch Import Modal */}
      {showBatchImport && <BatchImportModal onClose={() => setShowBatchImport(false)} />}
    </div>
  )
}
