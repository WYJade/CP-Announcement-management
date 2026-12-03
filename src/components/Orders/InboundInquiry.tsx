import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Download, ChevronRight, ChevronDown, X, Bot,
  Sparkles, AlertTriangle, TrendingDown, CheckCircle2,
  Package, MoreHorizontal, FileText,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface InboundRecord {
  id: string
  facility: string
  customer: string
  receiptNo: string
  status: 'Open' | 'Scheduled' | 'Daily Received' | 'MTD Received' | 'Closed' | 'Imported' | 'Cancelled' | 'Exception'
  rush: boolean
  title: string
  poNo: string
  destinationCode: string
  refNo: string
  carrier: string
  containerNo: string
  scacCode: string
  inYardTime: string
  receivedTime: string
  receivedDate: string
  equipmentType: string
  source: string
  createDate: string
  items: ItemDetail[]
}

interface ItemDetail {
  itemId: string
  shortDesc: string
  description: string
  supplier: string
  expectedQty: number
  receivedQty: number
  uom: string
  grade: string
}

const STATUS_TABS = ['All', 'Open', 'Scheduled', 'Daily Received', 'MTD Received']

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_DATA: InboundRecord[] = [
  {
    id: '1', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12337',
    status: 'Cancelled', rush: false, title: 'TCL NORTH AMERICA', poNo: 'UI005316-backorder-1', destinationCode: '', refNo: 'PKC0004104',
    carrier: 'Uline Inc.', containerNo: 'CON999', scacCode: 'ULIN', inYardTime: '2026-09-03 09:20:32',
    receivedTime: '', receivedDate: '', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [{ itemId: '02-32-00009', shortDesc: '02-32-00009', description: '-', supplier: 'Uline Inc.', expectedQty: 1, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '2', facility: 'Valley View', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-134826',
    status: 'Closed', rush: false, title: 'TCL NORTH AMERICA', poNo: 'BPXFERUN501', destinationCode: '', refNo: 'OKD000026Z',
    carrier: 'UNIS TRANSPORTATION', containerNo: 'CON333', scacCode: 'UTPA', inYardTime: '2026-09-03 08:49:37',
    receivedTime: '2026-09-03 08:56:06', receivedDate: '09/03/26', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [
      { itemId: 'TCL-TV32', shortDesc: '32" TV', description: '5,000 BTU, REMOTE CONTROL...', supplier: 'TCL MFG', expectedQty: 720, receivedQty: 720, uom: 'EA', grade: 'A' },
      { itemId: 'TCL-TV43', shortDesc: '43" TV', description: '43-inch Smart TV', supplier: 'TCL MFG', expectedQty: 15, receivedQty: 15, uom: 'EA', grade: 'A' },
    ],
  },
  {
    id: '3', facility: 'Valley View', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-194237',
    status: 'Closed', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226101600224', destinationCode: '', refNo: 'DNUS6101600106',
    carrier: '', containerNo: 'UMA1111', scacCode: '', inYardTime: '2026-09-03 08:32:14',
    receivedTime: '', receivedDate: '', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [{ itemId: 'TCL-ACCS', shortDesc: 'Accessory', description: 'TV Remote & Stand', supplier: 'TCL MFG', expectedQty: 50, receivedQty: 50, uom: 'EA', grade: '-' }],
  },
  {
    id: '4', facility: 'Valley View', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-192078',
    status: 'Imported', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226090800216', destinationCode: 'DEST-02', refNo: 'DNUS6090800402',
    carrier: 'USPS', containerNo: 'BOMX2222', scacCode: 'USPS', inYardTime: '2026-09-03 08:20:16',
    receivedTime: '', receivedDate: '', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [{ itemId: 'ADO-001', shortDesc: 'Home Decor', description: 'Wall Art Set', supplier: 'ADOORN MFG', expectedQty: 100, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '5', facility: 'Valley View', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-192077',
    status: 'Imported', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226090800215', destinationCode: '', refNo: 'DNUS6090800385',
    carrier: 'FEDX', containerNo: 'CON1111', scacCode: 'FEDX', inYardTime: '2026-09-03 08:21:44',
    receivedTime: '', receivedDate: '', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [{ itemId: 'ADO-002', shortDesc: 'Lamp', description: 'Floor Lamp Matte Black', supplier: 'ADOORN MFG', expectedQty: 30, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '6', facility: 'Valley View', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-190162',
    status: 'Exception', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226080500157', destinationCode: 'DEST-05', refNo: 'DNUS6080500077',
    carrier: 'USPS', containerNo: 'CON1555', scacCode: 'USPS', inYardTime: '2026-09-03 08:07:53',
    receivedTime: '2026-09-03 08:14:38', receivedDate: '09/03/26', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [
      { itemId: 'TOB-CF01', shortDesc: 'Coffee Pods', description: 'Single-Serve Coffee Pods 100ct', supplier: 'BEAN CORP', expectedQty: 500, receivedQty: 500, uom: 'BOX', grade: 'A' },
    ],
  },
  {
    id: '7', facility: 'Valley View', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-185210',
    status: 'Imported', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226514100001', destinationCode: 'DEST-05', refNo: 'DUS6051400002',
    carrier: 'USPS', containerNo: 'PTPT33', scacCode: 'USPS', inYardTime: '2026-09-03 07:56:20',
    receivedTime: '2026-09-03 08:02:23', receivedDate: '09/03/26', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [{ itemId: 'TOB-CF03', shortDesc: 'Espresso', description: 'Espresso Pods Dark Roast', supplier: 'BEAN CORP', expectedQty: 300, receivedQty: 300, uom: 'BOX', grade: 'A' }],
  },
  {
    id: '8', facility: 'Garden City, NY', customer: 'VITA COCO', receiptNo: 'RN-252756',
    status: 'Open', rush: true, title: 'VITA COCO – Q3 Stock', poNo: 'TERF2020', destinationCode: 'DEST-08', refNo: 'TERF2020',
    carrier: 'USPS', containerNo: 'JBL8989', scacCode: 'USPS', inYardTime: '2026-09-03 07:43:14',
    receivedTime: '', receivedDate: '', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-03',
    items: [{ itemId: 'VC-COCO1', shortDesc: 'Coconut Water', description: 'Pure Coconut Water 1L x12', supplier: 'VITA MFG', expectedQty: 400, receivedQty: 0, uom: 'CASE', grade: '-' }],
  },
  {
    id: '9', facility: 'Savannah, GA', customer: 'ORGAIN LLC', receiptNo: 'RN-252750',
    status: 'Scheduled', rush: false, title: 'ORGAIN – Protein', poNo: 'W066340', destinationCode: 'DEST-11', refNo: 'W066340',
    carrier: 'Unis Transportation SA', containerNo: 'W066340', scacCode: 'UNIS', inYardTime: '2026-09-02 22:50:46',
    receivedTime: '', receivedDate: '', equipmentType: 'Tractor Only',
    source: 'MANUAL', createDate: '2026-09-02',
    items: [
      { itemId: 'ORG-PR01', shortDesc: 'Protein Powder', description: 'Organic Protein Chocolate 2lb', supplier: 'ORGAIN MFG', expectedQty: 250, receivedQty: 0, uom: 'EA', grade: '-' },
      { itemId: 'ORG-PR02', shortDesc: 'Protein Bar', description: 'Organic Protein Bar Variety 12ct', supplier: 'ORGAIN MFG', expectedQty: 120, receivedQty: 0, uom: 'BOX', grade: '-' },
    ],
  },
]

// ─── AI Insights ──────────────────────────────────────────────────────────────
const AI_INSIGHTS = [
  { icon: <AlertTriangle size={12} className="text-amber-400 shrink-0 mt-0.5" />, text: '2 Rush receipts (RN-252761, RN-252756) are Open with no received time — carrier follow-up recommended.', level: 'warn' },
  { icon: <TrendingDown size={12} className="text-red-400 shrink-0 mt-0.5" />,    text: 'RN-252762 (UMA1111) has been In Yard since 08:32 with 0 units received. Investigate dock assignment.',  level: 'alert' },
  { icon: <CheckCircle2 size={12} className="text-emerald-400 shrink-0 mt-0.5" />,text: '3 receipts completed today — 100% of Daily Received target met for Valley View.',                          level: 'ok' },
  { icon: <Package size={12} className="text-blue-400 shrink-0 mt-0.5" />,        text: 'RN-134826 received 720/720 units (100%). All units accounted for.',                                            level: 'info' },
]

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    'Open':           'bg-blue-100 text-blue-700',
    'Scheduled':      'bg-violet-100 text-violet-700',
    'Daily Received': 'bg-emerald-100 text-emerald-700',
    'MTD Received':   'bg-teal-100 text-teal-700',
    'Closed':         'bg-gray-100 text-gray-500',
    'Imported':       'bg-indigo-100 text-indigo-700',
    'Cancelled':      'bg-red-100 text-red-600',
    'Exception':      'bg-orange-100 text-orange-700',
  }
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${map[status] ?? 'bg-gray-100 text-gray-500'}`}>
      {status}
    </span>
  )
}

// ─── Charge Line Item data ────────────────────────────────────────────────────
const INBOUND_CHARGE_LINE_ITEMS = [
  { invoiceType:'Storage',  invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly',                 uom:'Large Bin', priceOrMarkup:'$4.000',  qty:2,    amount:'$8.00'      },
  { invoiceType:'Storage',  invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;REGULAR PALLET',  uom:'Pallet',    priceOrMarkup:'$9.000',  qty:2477, amount:'$22,293.00' },
  { invoiceType:'Storage',  invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;OVERSIZED PALLET', uom:'Pallet',    priceOrMarkup:'$11.700', qty:9,    amount:'$105.30'    },
  { invoiceType:'Storage',  invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;REGULAR PALLET',  uom:'Rack',      priceOrMarkup:'$9.000',  qty:359,  amount:'$3,231.00'  },
]

const statusCls: Record<string, string> = {
  Invoiced:  'bg-emerald-100 text-emerald-700',
  Pending:   'bg-amber-100 text-amber-700',
  Draft:     'bg-gray-100 text-gray-500',
  Cancelled: 'bg-red-100 text-red-600',
}

// ─── Item Level Details Modal ─────────────────────────────────────────────────
function ItemLevelModal({ record, onClose }: { record: InboundRecord; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'item_lines' | 'charge_line_item'>('item_lines')

  // 截图中的列（Item Lines）
  const cols = [
    'Item ID','Short Desc','Description','Supplier','Lot #','Expiration Date','Grade',
    'Expected Qty','Expected BaseQty','Expected UOM',
    'Received Qty','Received BaseQty','Received UOM',
    'Expected Total CFT','Received Total CFT',
  ]

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">Item Level Details - Receipt: {record.receiptNo}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
        </div>

        {/* Sub-header — matches screenshot purple style */}
        <div className="px-6 py-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-primary-700">Item Level Details</p>
          <p className="text-[11px] text-primary-500 mt-0.5">
            Receipt {record.receiptNo} | Title: {record.title} ({record.customer})
          </p>
        </div>

        {/* Tab bar + Print PDF */}
        <div className="flex items-end border-b border-gray-200 px-6 bg-white">
          {([
            { key: 'item_lines',       label: 'Item Lines' },
            { key: 'charge_line_item', label: 'Charge Line Item' },
          ] as { key: 'item_lines' | 'charge_line_item'; label: string }[]).map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex items-center px-4 py-3 text-xs font-medium border-b-2 transition-colors -mb-px ${
                activeTab === t.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {t.label}
            </button>
          ))}
          <div className="ml-auto pb-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
              <FileText size={12} /> Print PDF
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">

          {/* Item Lines */}
          {activeTab === 'item_lines' && (
            <div className="p-6 overflow-x-auto">
              <table className="text-xs border-collapse min-w-max w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {cols.map(h => (
                      <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-500 uppercase whitespace-nowrap border-r border-gray-100 last:border-0 text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {record.items.map((item, i) => (
                    <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-3 font-medium text-gray-800 whitespace-nowrap border-r border-gray-100">{item.itemId}</td>
                      <td className="py-3 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.shortDesc}</td>
                      <td className="py-3 px-3 text-gray-700 whitespace-nowrap border-r border-gray-100 max-w-[200px] truncate">{item.description}</td>
                      <td className="py-3 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.supplier}</td>
                      <td className="py-3 px-3 text-gray-400 whitespace-nowrap border-r border-gray-100">—</td>
                      <td className="py-3 px-3 text-gray-400 whitespace-nowrap border-r border-gray-100">—</td>
                      <td className="py-3 px-3 text-gray-500 whitespace-nowrap border-r border-gray-100">{item.grade}</td>
                      <td className="py-3 px-3 text-gray-800 font-medium whitespace-nowrap border-r border-gray-100">{item.expectedQty}</td>
                      <td className="py-3 px-3 text-gray-500 whitespace-nowrap border-r border-gray-100">{item.expectedQty}</td>
                      <td className="py-3 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.uom}</td>
                      <td className={`py-3 px-3 font-semibold whitespace-nowrap border-r border-gray-100 ${item.receivedQty < item.expectedQty ? 'text-orange-600' : 'text-emerald-600'}`}>{item.receivedQty}</td>
                      <td className="py-3 px-3 text-gray-500 whitespace-nowrap border-r border-gray-100">{item.receivedQty}</td>
                      <td className="py-3 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.uom}</td>
                      <td className="py-3 px-3 text-gray-400 whitespace-nowrap border-r border-gray-100">—</td>
                      <td className="py-3 px-3 text-gray-400 whitespace-nowrap">—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* scrollbar indicator — matches screenshot purple progress bar */}
              <div className="mt-3 h-1 w-full bg-gray-100 rounded-full">
                <div className="h-1 w-1/4 bg-primary-500 rounded-full" />
              </div>

              {/* Carrier info block */}
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-4 gap-4 text-xs">
                {[
                  { label: 'Carrier',         value: record.carrier || '—'       },
                  { label: 'Container No',     value: record.containerNo || '—'   },
                  { label: 'SCAC Code',        value: record.scacCode || '—'      },
                  { label: 'Equipment Type',   value: record.equipmentType        },
                  { label: 'In Yard Time',     value: record.inYardTime || '—'    },
                  { label: 'Received Time',    value: record.receivedTime || '—'  },
                  { label: 'Received Date',    value: record.receivedDate || '—'  },
                  { label: 'Source',           value: record.source               },
                ].map((f, i) => (
                  <div key={i}>
                    <p className="text-gray-400 mb-0.5">{f.label}</p>
                    <p className="font-medium text-gray-700">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charge Line Item */}
          {activeTab === 'charge_line_item' && (
            <div className="p-6">
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {['Invoice #','Invoice Type','Invoice Status','Item Name','Description','UOM','Price Or Markup','Qty','Amount'].map(h => (
                        <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-500 uppercase tracking-wider text-[10px] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {INBOUND_CHARGE_LINE_ITEMS.map((r, i) => (
                      <tr key={i} className="hover:bg-gray-50/60">
                        <td className="py-2.5 px-3 text-gray-400">—</td>
                        <td className="py-2.5 px-3 text-gray-600">{r.invoiceType}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${statusCls[r.invoiceStatus] ?? 'bg-gray-100 text-gray-500'}`}>
                            {r.invoiceStatus}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-gray-800">{r.itemName}</td>
                        <td className="py-2.5 px-3 text-gray-600 max-w-[200px] truncate" title={r.description}>{r.description}</td>
                        <td className="py-2.5 px-3 text-gray-600">{r.uom}</td>
                        <td className="py-2.5 px-3 font-medium text-gray-700">{r.priceOrMarkup}</td>
                        <td className="py-2.5 px-3 text-gray-700">{r.qty.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-semibold text-gray-800">{r.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-4 py-2 border-t border-gray-100 text-[10px] text-gray-400">
                  {INBOUND_CHARGE_LINE_ITEMS.length} items per page
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function InboundInquiry() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab]     = useState('All')
  const [detailRecord, setDetailRecord] = useState<InboundRecord | null>(null)
  const [search, setSearch]           = useState('')
  const [customer, setCustomer]       = useState('All Customers')
  const [facility, setFacility]       = useState('All Facilities')
  const [aiExpanded, setAiExpanded]   = useState(true)

  const customers = ['All Customers', ...Array.from(new Set(MOCK_DATA.map(d => d.customer)))]
  const facilities = ['All Facilities', ...Array.from(new Set(MOCK_DATA.map(d => d.facility)))]

  const filtered = MOCK_DATA.filter(d => {
    if (activeTab !== 'All' && d.status !== activeTab) return false
    if (customer !== 'All Customers' && d.customer !== customer) return false
    if (facility !== 'All Facilities' && d.facility !== facility) return false
    if (search && !d.receiptNo.toLowerCase().includes(search.toLowerCase()) &&
        !d.refNo.toLowerCase().includes(search.toLowerCase()) &&
        !d.poNo.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const counts: Record<string, number> = {
    All: MOCK_DATA.length,
    Open: MOCK_DATA.filter(d => d.status === 'Open').length,
    Scheduled: MOCK_DATA.filter(d => d.status === 'Scheduled').length,
    'Daily Received': MOCK_DATA.filter(d => d.status === 'Daily Received').length,
    'MTD Received': MOCK_DATA.filter(d => d.status === 'MTD Received').length,
  }

  return (
    <div className="p-6">

      {/* ── Header + AI ── */}
      <div className="flex items-start gap-4 mb-5">
        <h1 className="text-2xl font-bold text-gray-900 shrink-0">Inbound Inquiry</h1>
        <div className="flex-1 bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 rounded-xl px-4 py-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 flex-1 min-w-0">
              <div className="w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                <Bot size={13} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Sparkles size={11} className="text-violet-500" />
                  <p className="text-[11px] font-bold text-violet-700 uppercase tracking-wide">AI Analysis</p>
                  <span className="text-[10px] text-violet-400">· Based on current list data</span>
                </div>
                {aiExpanded && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    {AI_INSIGHTS.map((insight, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        {insight.icon}
                        <p className="text-[11px] text-gray-700 leading-snug">{insight.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button onClick={() => setAiExpanded(v => !v)}
              className="text-[10px] text-violet-500 hover:text-violet-700 font-medium shrink-0 mt-0.5">
              {aiExpanded ? 'Collapse' : 'Expand'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
        <div className="grid grid-cols-4 gap-3">
          {['Created Date Range','Appointment Date Range','In Yard Date Range','Received Date Range'].map(label => (
            <div key={label}>
              <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
              <input type="text" placeholder="Start — End"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400" />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Search By</label>
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Receipt / PO / Ref / CNTR"
                className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Item Keyword</label>
            <input type="text" placeholder="Item ID / UPC Code / AKA"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Customer <span className="text-red-400">*</span></label>
            <select value={customer} onChange={e => setCustomer(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
              {customers.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Facility <span className="text-red-400">*</span></label>
            <select value={facility} onChange={e => setFacility(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
              {facilities.map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
            <input type="text" placeholder="Input to search"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Billing Grade</label>
            <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
              <option>All</option><option>A</option><option>B</option><option>C</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Inquiry Status</label>
            <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400">
              <option>All</option><option>Open</option><option>Scheduled</option><option>Closed</option><option>Imported</option><option>Cancelled</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-3">
          <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <Download size={13} /> Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
            <Search size={13} /> Search
          </button>
        </div>
      </div>

      {/* ── Status Tabs ── */}
      <div className="flex items-center gap-0.5 mb-4 border-b border-gray-200">
        {STATUS_TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
              activeTab === tab ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-400'
            }`}>{counts[tab] ?? 0}</span>
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1.5 pb-2">
          <span className="text-xs text-gray-400">{filtered.length} results</span>
          <button className="flex items-center gap-1 px-2.5 py-1 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">Columns</button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="w-8 py-3 px-3" />
                <th className="w-6 py-3 px-2" />
                {['Facility','Customer','Receipt #','Status','Rush','Title','PO #','Destination Code','Ref#','Action'].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={12} className="text-center py-16">
                  <Search size={32} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-sm text-gray-400">No data found</p>
                </td></tr>
              ) : filtered.map(row => (
                <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3 px-3">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                  </td>
                  {/* > 箭头 — 弹出 Item Level Details Modal */}
                  <td className="py-3 px-2">
                    <button onClick={() => setDetailRecord(row)}
                      className="text-gray-400 hover:text-primary-600 transition-colors">
                      <ChevronRight size={14} />
                    </button>
                  </td>
                  <td className="py-3 px-3 text-xs text-gray-600">{row.facility}</td>
                  <td className="py-3 px-3 text-xs font-medium text-gray-700">{row.customer}</td>
                  {/* Receipt # — 点击跳转到 Inbound Receipt Entry 页面 */}
                  <td className="py-3 px-3">
                    <button
                      onClick={() => navigate(`/inbound/receipt/${row.receiptNo}`)}
                      className="text-primary-600 hover:text-primary-800 hover:underline text-xs font-medium">
                      {row.receiptNo}
                    </button>
                  </td>
                  <td className="py-3 px-3"><StatusBadge status={row.status} /></td>
                  <td className="py-3 px-3">
                    {row.rush
                      ? <span className="text-[10px] bg-red-100 text-red-600 font-semibold px-1.5 py-0.5 rounded">Yes</span>
                      : <span className="text-xs text-gray-400">No</span>}
                  </td>
                  <td className="py-3 px-3 text-xs text-gray-700 max-w-[140px] truncate">{row.title}</td>
                  <td className="py-3 px-3 text-xs text-gray-500">{row.poNo || '—'}</td>
                  <td className="py-3 px-3 text-xs text-gray-400">{row.destinationCode || '—'}</td>
                  <td className="py-3 px-3 text-xs text-gray-500">{row.refNo || '—'}</td>
                  <td className="py-3 px-3">
                    <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100">
                      <MoreHorizontal size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Item Level Details Modal */}
      {detailRecord && <ItemLevelModal record={detailRecord} onClose={() => setDetailRecord(null)} />}
    </div>
  )
}
