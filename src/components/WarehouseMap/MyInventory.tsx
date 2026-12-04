import { useState } from 'react'
import { Search, Eye, X, ChevronDown, Maximize2 } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface InventorySummaryRow {
  locationPrefix: string
  locationType: string
  totalQty: number
  details: InventoryDetail[]
}

interface InventoryDetail {
  location: string
  lp: string
  item: string
  description: string
  title: string
  customer: string
  quantity: number
  uom: string
}

// ─── Mock Summary Data ────────────────────────────────────────────────────────
const INVENTORY_SUMMARY: InventorySummaryRow[] = [
  {
    locationPrefix: '01.075', locationType: 'Floor Stor...', totalQty: 46,
    details: [
      { location:'01.075', lp:'HLP-4025465', item:'S-22946',      description:'S-22946',    title:'ADOORN LLC', customer:'ADOORN LLC', quantity:10, uom:'CS' },
      { location:'01.075', lp:'HLP-4025465', item:'02-39-00039',  description:'',           title:'ADOORN LLC', customer:'ADOORN LLC', quantity:10, uom:'CS' },
      { location:'01.075', lp:'HLP-4025465', item:'02-39-00039',  description:'',           title:'ADOORN LLC', customer:'ADOORN LLC', quantity:20, uom:'CS' },
      { location:'01.075', lp:'HLP-4025465', item:'S-22946',      description:'S-22946',    title:'ADOORN LLC', customer:'ADOORN LLC', quantity:6,  uom:'CS' },
    ],
  },
  {
    locationPrefix: 'RL3', locationType: 'STAGING', totalQty: 4,
    details: [
      { location:'RL3', lp:'HLP-3014820', item:'FW-2024-BLK',   description:'Black Sneaker Size 10', title:'ADOORN LLC', customer:'ADOORN LLC', quantity:4, uom:'EA' },
    ],
  },
  {
    locationPrefix: '67.054', locationType: 'LOCATION', totalQty: 3879,
    details: [
      { location:'67.054', lp:'HLP-7054001', item:'TCL-55Q5', description:'55" QLED Smart TV', title:'TCL NORTH AMERICA', customer:'TCL NORTH AMERICA', quantity:1200, uom:'EA' },
      { location:'67.054', lp:'HLP-7054002', item:'TCL-65Q7', description:'65" QLED Smart TV', title:'TCL NORTH AMERICA', customer:'TCL NORTH AMERICA', quantity:2679, uom:'EA' },
    ],
  },
  {
    locationPrefix: '68.064', locationType: 'LOCATION', totalQty: 2,
    details: [
      { location:'68.064', lp:'HLP-6406401', item:'ORG-PR01', description:'Organic Protein Chocolate 2lb', title:'ORGAIN LLC', customer:'ORGAIN LLC', quantity:2, uom:'EA' },
    ],
  },
  {
    locationPrefix: '68.083', locationType: 'LOCATION', totalQty: 5,
    details: [
      { location:'68.083', lp:'HLP-6808301', item:'VC-CW-1L', description:'Pure Coconut Water 1L x12', title:'VITA COCO', customer:'VITA COCO', quantity:5, uom:'CASE' },
    ],
  },
  {
    locationPrefix: 'RMS.01', locationType: 'LOCATION', totalQty: 10204,
    details: [
      { location:'RMS.01', lp:'HLP-RMS0101', item:'BEAN-ESP', description:'Espresso Pods Dark Roast 100ct', title:'THE ONLY BEAN LLC', customer:'THE ONLY BEAN LLC', quantity:5000, uom:'BOX' },
      { location:'RMS.01', lp:'HLP-RMS0102', item:'BEAN-CF1', description:'Ground Coffee 12oz', title:'THE ONLY BEAN LLC', customer:'THE ONLY BEAN LLC', quantity:5204, uom:'BAG' },
    ],
  },
  {
    locationPrefix: '68.081', locationType: 'LOCATION', totalQty: 30,
    details: [
      { location:'68.081', lp:'HLP-6808101', item:'ADO-LAMP', description:'Floor Lamp Matte Black', title:'ADOORN LLC', customer:'ADOORN LLC', quantity:30, uom:'EA' },
    ],
  },
  {
    locationPrefix: '67.009', locationType: 'LOCATION', totalQty: 1,
    details: [
      { location:'67.009', lp:'HLP-6700901', item:'ADO-ART', description:'Modern Wall Art Set 3-Piece', title:'ADOORN LLC', customer:'ADOORN LLC', quantity:1, uom:'SET' },
    ],
  },
  {
    locationPrefix: '21.027', locationType: 'Rack', totalQty: 248,
    details: [
      { location:'21.027', lp:'HLP-2102701', item:'TCL-32S5', description:'32-inch Smart TV', title:'TCL NORTH AMERICA', customer:'TCL NORTH AMERICA', quantity:248, uom:'EA' },
    ],
  },
]

const CUSTOMERS = ['ADOORN LLC', 'TCL NORTH AMERICA', 'VITA COCO', 'ORGAIN LLC', 'THE ONLY BEAN LLC']
const FACILITIES = ['Seabrook', 'Valley View', 'Innovation', 'Savannah DC']

// ─── Qty color helper ─────────────────────────────────────────────────────────
function qtyColor(qty: number): string {
  if (qty <= 40)  return 'bg-gray-200 text-gray-700'
  if (qty <= 80)  return 'bg-orange-200 text-orange-800'
  if (qty <= 120) return 'bg-orange-400 text-white'
  if (qty <= 160) return 'bg-red-500 text-white'
  return 'bg-red-700 text-white'
}

// ─── Map placeholder (SVG warehouse floor plan style) ────────────────────────
function WarehouseMapPlaceholder({ facility }: { facility: string }) {
  return (
    <div className="relative w-full h-full bg-[#e8f4e8] overflow-hidden">
      {/* Road-like background */}
      <svg width="100%" height="100%" viewBox="0 0 700 500" preserveAspectRatio="xMidYMid slice">
        {/* Background */}
        <rect width="700" height="500" fill="#e8f4e8" />
        {/* Roads */}
        <path d="M0,80 Q200,60 400,100 T700,80" stroke="#c8d8c8" strokeWidth="30" fill="none" />
        <path d="M0,420 Q150,400 350,430 T700,410" stroke="#c8d8c8" strokeWidth="25" fill="none" />
        <path d="M600,0 Q620,200 580,500" stroke="#c8d8c8" strokeWidth="20" fill="none" />
        {/* Warehouse building */}
        <rect x="100" y="130" width="420" height="230" rx="4" fill="#f5f0dc" stroke="#c8b87a" strokeWidth="2"/>
        {/* Zones inside */}
        <rect x="110" y="140" width="180" height="210" rx="2" fill="#e8e0c0" stroke="#c8b87a" strokeWidth="1" strokeDasharray="4"/>
        <rect x="300" y="140" width="210" height="100" rx="2" fill="#b8d8f8" stroke="#6090c0" strokeWidth="1" strokeDasharray="4"/>
        <rect x="300" y="250" width="210" height="100" rx="2" fill="#c8e8c8" stroke="#60a060" strokeWidth="1" strokeDasharray="4"/>
        {/* Rack indicator (blue) */}
        <rect x="250" y="175" width="30" height="80" rx="2" fill="#4040e8" opacity="0.7"/>
        {/* Dock doors */}
        <rect x="100" y="290" width="20" height="30" rx="1" fill="#808080"/>
        <rect x="130" y="290" width="20" height="30" rx="1" fill="#808080"/>
        <rect x="160" y="290" width="20" height="30" rx="1" fill="#808080"/>
      </svg>
      {/* Facility chip */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white border border-gray-300 rounded-full px-3 py-1.5 shadow-sm text-xs font-semibold text-primary-700">
        Facility: <span className="text-primary-600">{facility}</span>
        <button className="text-gray-400 hover:text-gray-600 ml-1"><X size={12} /></button>
      </div>
      {/* Map / Satellite toggle */}
      <div className="absolute top-3 right-10 flex items-center gap-0 shadow-sm">
        <button className="flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-l-lg">
          Map <ChevronDown size={11} />
        </button>
        <button className="px-3 py-1.5 bg-white border border-gray-200 text-xs text-gray-600 rounded-r-lg hover:bg-gray-50">
          Satellite
        </button>
      </div>
      {/* Fullscreen button */}
      <button className="absolute top-3 right-3 p-1.5 bg-white border border-gray-200 rounded shadow-sm hover:bg-gray-50">
        <Maximize2 size={12} className="text-gray-500" />
      </button>
      {/* Layer Control */}
      <div className="absolute bottom-6 right-3 bg-white border border-gray-200 rounded-lg shadow-md p-3 text-xs w-36">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-gray-700">Layer Control</span>
          <span className="text-primary-600 cursor-pointer">0</span>
        </div>
        {[
          { label: 'Zone', color: '#f5f0dc' },
          { label: 'Rack', color: '#4040e8' },
          { label: 'Bulk', color: '#c8e8c8' },
          { label: 'Dock', color: '#808080' },
        ].map(l => (
          <div key={l.label} className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border border-gray-200" style={{ background: l.color }} />
              <span className="text-gray-600">{l.label}</span>
            </div>
            <span className="text-primary-500 cursor-pointer hover:underline">hide</span>
          </div>
        ))}
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="font-semibold text-gray-700 mb-1">Inventory Legend</p>
          {['0-40','40-80','80-120','120-160','150+','Search Match'].map((r, i) => (
            <div key={r} className="flex items-center gap-1.5 mb-0.5">
              <span className={`w-3 h-3 rounded-sm ${i===0?'bg-gray-200':i===1?'bg-orange-200':i===2?'bg-orange-400':i===3?'bg-red-500':i===4?'bg-red-700':'border-2 border-primary-500 bg-white'}`} />
              <span className="text-gray-500 text-[10px]">{r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Inventory Detail Modal ───────────────────────────────────────────────────
function InventoryDetailModal({ row, onClose }: { row: InventorySummaryRow; onClose: () => void }) {
  const [viewMode, setViewMode] = useState<'table' | 'model'>('table')
  const [page, setPage] = useState(1)
  const [gotoPage, setGotoPage] = useState('1')

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">Inventory Detail - {row.locationPrefix}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
        </div>

        {/* Summary + toggle */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">Total Records: <span className="font-semibold text-gray-800">{row.details.length}</span></span>
            <span className="text-gray-500">Total Qty:
              <span className={`ml-2 inline-flex px-2.5 py-0.5 rounded font-bold text-sm ${qtyColor(row.totalQty)}`}>{row.totalQty}</span>
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-l-lg border transition-colors ${viewMode === 'table' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
              ⊞ Table View
            </button>
            <button onClick={() => setViewMode('model')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-r-lg border-t border-r border-b transition-colors ${viewMode === 'model' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
              ⊟ Model View
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['Location','LP','Item','Description','Title','Customer','Quantity'].map(h => (
                  <th key={h} className="text-left py-2.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {row.details.map((d, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="py-2.5 px-4 text-gray-700">{d.location}</td>
                  <td className="py-2.5 px-4 text-gray-600 font-mono text-xs">{d.lp}</td>
                  <td className="py-2.5 px-4 text-gray-700 font-medium">{d.item}</td>
                  <td className="py-2.5 px-4 text-gray-500">{d.description || '—'}</td>
                  <td className="py-2.5 px-4 text-primary-600">{d.title}</td>
                  <td className="py-2.5 px-4 text-primary-600">{d.customer}</td>
                  <td className="py-2.5 px-4 text-primary-600 font-semibold">{d.quantity} {d.uom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer pagination */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
          <span className="text-xs text-gray-500">Total {row.details.length}</span>
          <div className="flex items-center gap-2">
            <select className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none">
              <option>10x...</option><option>20x...</option>
            </select>
            <button className="w-7 h-7 rounded bg-primary-600 text-white text-xs font-bold flex items-center justify-center">{page}</button>
            <span className="text-xs text-gray-500">Go to</span>
            <input type="text" value={gotoPage} onChange={e => setGotoPage(e.target.value)}
              className="w-10 border border-gray-200 rounded px-2 py-1 text-xs text-center focus:outline-none" />
          </div>
          <button onClick={onClose}
            className="px-5 py-2 border border-gray-300 text-sm text-gray-700 rounded-lg hover:bg-gray-50">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MyInventory() {
  const [customer, setCustomer] = useState('ADOORN LLC')
  const [facility, setFacility] = useState('Seabrook')
  const [item, setItem]         = useState('')
  const [detailRow, setDetailRow] = useState<InventorySummaryRow | null>(null)

  const total = INVENTORY_SUMMARY.reduce((s, r) => s + r.totalQty, 0)

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">

      {/* ── Left panel ── */}
      <div className="w-[380px] shrink-0 border-r border-gray-200 bg-white overflow-y-auto flex flex-col">
        {/* Page title */}
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900">Inventory</h1>
        </div>

        {/* Filters */}
        <div className="px-5 py-4 space-y-3 border-b border-gray-100">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Customer</label>
              <select value={customer} onChange={e => setCustomer(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-primary-400">
                {CUSTOMERS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Title</label>
              <div className="relative">
                <select className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-primary-400 appearance-none">
                  <option>Select</option>
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Item</label>
              <div className="relative">
                <select value={item} onChange={e => setItem(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-primary-400 appearance-none">
                  <option value="">Select</option>
                  {INVENTORY_SUMMARY.map(r => r.details.map(d => d.item)).flat().filter((v,i,a)=>a.indexOf(v)===i).map(it => <option key={it}>{it}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <button className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
              <Search size={13} /> Search
            </button>
          </div>
        </div>

        {/* Inventory Summary */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-5 py-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">Inventory Summary</p>
            <p className="text-xs text-gray-500">Total: <span className="font-semibold text-gray-800">{total.toLocaleString()}</span></p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-5 text-xs font-semibold text-gray-500">Location Prefix</th>
                <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500">Location Type</th>
                <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500">Total Qty</th>
                <th className="py-2 px-3 text-xs font-semibold text-gray-500">View Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {INVENTORY_SUMMARY.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 px-5 text-gray-700 font-medium">{row.locationPrefix}</td>
                  <td className="py-2.5 px-3 text-gray-500 text-xs">{row.locationType}</td>
                  <td className="py-2.5 px-3">
                    <span className={`inline-flex px-2.5 py-0.5 rounded font-bold text-xs ${qtyColor(row.totalQty)}`}>
                      {row.totalQty.toLocaleString()}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button onClick={() => setDetailRow(row)}
                      className="inline-flex items-center justify-center w-7 h-7 border border-primary-300 rounded text-primary-600 hover:bg-primary-50 transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Map panel ── */}
      <div className="flex-1 relative">
        <WarehouseMapPlaceholder facility={facility} />
      </div>

      {/* Detail modal */}
      {detailRow && <InventoryDetailModal row={detailRow} onClose={() => setDetailRow(null)} />}
    </div>
  )
}
