import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Download, ChevronRight, X, Bot,
  Sparkles, AlertTriangle, TrendingDown, CheckCircle2,
  Package, MoreHorizontal, FileText, SlidersHorizontal,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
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

interface InboundRecord {
  id: string
  // 筛选区
  facility: string
  customer: string
  receiptNo: string
  status: string
  rush: boolean
  title: string
  poNo: string
  destinationCode: string
  refNo: string
  // 截图列组1
  carrier: string
  containerNo: string
  bol: string
  trackingNo: string
  scacCode: string
  appointmentTime: string
  inYardTime: string
  receivedStartTime: string
  dockCheckInTime: string
  dockCheckOutTime: string
  // 截图列组2
  devannedDate: string
  equipmentType: string
  receivedTime: string
  receivedDate: string
  shippingInstruction: string
  invoiceNo: string
  receiptDynamicProperty: string
  source: string
  offloadType: string
  createTime: string
  updateTime: string
  scheduleDate: string
  // 额外
  fulfillmentCost: string
  items: ItemDetail[]
}

const STATUS_TABS = ['All', 'Open', 'Scheduled', 'Daily Received', 'MTD Received']

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_DATA: InboundRecord[] = [
  {
    id: '1', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12337',
    status: 'Cancelled', rush: false, title: 'TCL NORTH AMERICA', poNo: 'UI005316-backorder-1', destinationCode: '', refNo: 'PKC0004104',
    carrier: 'UNKN', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '', receivedDate: '',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'PUBLIC_API', offloadType: '', createTime: '2026-06-25 00:18:30', updateTime: '2026-06-25 09:38:39', scheduleDate: '',
    fulfillmentCost: '—',
    items: [{ itemId: '02-32-00009', shortDesc: '02-32-00009', description: '-', supplier: 'Uline Inc.', expectedQty: 1, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '2', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12336',
    status: 'Cancelled', rush: false, title: 'TCL NORTH AMERICA', poNo: 'UI005135-backorder-1', destinationCode: '', refNo: 'PRO0003993',
    carrier: 'UNKN', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '', receivedDate: '',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'PUBLIC_API', offloadType: '', createTime: '2026-06-25 00:18:28', updateTime: '2026-06-25 09:38:57', scheduleDate: '',
    fulfillmentCost: '—',
    items: [{ itemId: 'TCL-TV32', shortDesc: '32"TV', description: '32-inch TV', supplier: 'TCL MFG', expectedQty: 10, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '3', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12335',
    status: 'Cancelled', rush: false, title: 'TCL NORTH AMERICA', poNo: 'UI004968-backorder-1', destinationCode: '', refNo: 'PRO0003869',
    carrier: 'UNKN', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '', receivedDate: '',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'PUBLIC_API', offloadType: '', createTime: '2026-06-25 00:18:26', updateTime: '2026-06-25 09:39:20', scheduleDate: '',
    fulfillmentCost: '—',
    items: [{ itemId: 'TCL-TV43', shortDesc: '43"TV', description: '43-inch TV', supplier: 'TCL MFG', expectedQty: 8, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '4', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12270',
    status: 'Closed', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226012300042', destinationCode: '', refNo: 'DNUS56012300021',
    carrier: '', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '2026-01-23 10:31:15', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '2026-01-23 10:31:15', receivedDate: '01/23/26',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'EDI', offloadType: '', createTime: '2026-01-23 10:31:15', updateTime: '2026-03-07 17:44:25', scheduleDate: '2026-01-23 00:00:00',
    fulfillmentCost: '$45.00',
    items: [{ itemId: 'TCL-TV55', shortDesc: '55"TV', description: '55-inch TV', supplier: 'TCL MFG', expectedQty: 20, receivedQty: 20, uom: 'EA', grade: 'A' }],
  },
  {
    id: '5', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12269',
    status: 'Closed', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226012300041', destinationCode: '', refNo: 'DNUS56012300020',
    carrier: '', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '2026-01-23 10:31:14', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '2026-01-23 10:31:14', receivedDate: '01/23/26',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'EDI', offloadType: '', createTime: '2026-01-23 10:31:14', updateTime: '2026-03-07 17:44:25', scheduleDate: '2026-01-23 00:00:00',
    fulfillmentCost: '$62.50',
    items: [{ itemId: 'TCL-TV65', shortDesc: '65"TV', description: '65-inch TV', supplier: 'TCL MFG', expectedQty: 15, receivedQty: 15, uom: 'EA', grade: 'A' }],
  },
  {
    id: '6', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12265',
    status: 'Closed', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0226011400035', destinationCode: '', refNo: 'DNUS56011400066',
    carrier: '', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '', receivedDate: '',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'EDI', offloadType: '', createTime: '2026-01-14 09:30:00', updateTime: '2026-03-07 17:44:25', scheduleDate: '',
    fulfillmentCost: '—',
    items: [{ itemId: 'TCL-TV75', shortDesc: '75"TV', description: '75-inch TV', supplier: 'TCL MFG', expectedQty: 10, receivedQty: 10, uom: 'EA', grade: 'A' }],
  },
  {
    id: '7', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12260',
    status: 'Cancelled', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0225123100002', destinationCode: '', refNo: 'DNUS55123100002',
    carrier: '', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '', receivedDate: '',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'EDI', offloadType: '', createTime: '2025-12-31 09:00:00', updateTime: '2026-03-07 17:44:25', scheduleDate: '',
    fulfillmentCost: '—',
    items: [{ itemId: 'TCL-TV85', shortDesc: '85"TV', description: '85-inch TV', supplier: 'TCL MFG', expectedQty: 5, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
  {
    id: '8', facility: 'Innovation', customer: 'TCL NORTH AMERICA', receiptNo: 'RN-12259',
    status: 'Cancelled', rush: false, title: 'TCL NORTH AMERICA', poNo: 'US0225122900163', destinationCode: '', refNo: 'DNUS55122900035',
    carrier: '', containerNo: '', bol: '', trackingNo: '', scacCode: '',
    appointmentTime: '', inYardTime: '', receivedStartTime: '', dockCheckInTime: '', dockCheckOutTime: '',
    devannedDate: '', equipmentType: '', receivedTime: '', receivedDate: '',
    shippingInstruction: '', invoiceNo: '', receiptDynamicProperty: '[object Object]',
    source: 'EDI', offloadType: '', createTime: '2025-12-29 08:00:00', updateTime: '2026-03-07 17:44:25', scheduleDate: '',
    fulfillmentCost: '—',
    items: [{ itemId: 'TCL-ACCS', shortDesc: 'Accessory', description: 'TV Accessories', supplier: 'TCL MFG', expectedQty: 50, receivedQty: 0, uom: 'EA', grade: '-' }],
  },
]

// ─── AI Insights ──────────────────────────────────────────────────────────────
const AI_INSIGHTS = [
  { icon: <AlertTriangle size={12} className="text-amber-400 shrink-0 mt-0.5" />, text: '3 Cancelled receipts via PUBLIC_API — verify if re-import is needed.', level: 'warn' },
  { icon: <TrendingDown size={12} className="text-red-400 shrink-0 mt-0.5" />,    text: 'RN-12260, RN-12259 Cancelled with no Received Time — investigate root cause.', level: 'alert' },
  { icon: <CheckCircle2 size={12} className="text-emerald-400 shrink-0 mt-0.5" />,text: '2 receipts (RN-12270, RN-12269) Closed with EDI source, 100% received.', level: 'ok' },
  { icon: <Package size={12} className="text-blue-400 shrink-0 mt-0.5" />,        text: 'Fulfillment costs available for Closed receipts. Total: $107.50 this period.', level: 'info' },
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

  const cols = [
    'Item ID','Short Desc','Description','Supplier','Lot #','Expiration Date','Grade',
    'Expected Qty','Expected BaseQty','Expected UOM',
    'Received Qty','Received BaseQty','Received UOM',
    'Expected Total CFT','Received Total CFT',
  ]

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">Item Level Details - Receipt: {record.receiptNo}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
        </div>
        <div className="px-6 py-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-primary-700">Item Level Details</p>
          <p className="text-[11px] text-primary-500 mt-0.5">Receipt {record.receiptNo} | Title: {record.title} ({record.customer})</p>
        </div>
        <div className="flex items-end border-b border-gray-200 px-6 bg-white">
          {([
            { key: 'item_lines',       label: 'Item Lines' },
            { key: 'charge_line_item', label: 'Charge Line Item' },
          ] as { key: 'item_lines' | 'charge_line_item'; label: string }[]).map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex items-center px-4 py-3 text-xs font-medium border-b-2 transition-colors -mb-px ${
                activeTab === t.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>{t.label}</button>
          ))}
          <div className="ml-auto pb-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
              <FileText size={12} /> Print PDF
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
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
              <div className="mt-3 h-1 w-full bg-gray-100 rounded-full"><div className="h-1 w-1/4 bg-primary-500 rounded-full" /></div>
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-4 gap-4 text-xs">
                {[
                  { label: 'Carrier',       value: record.carrier || '—'      },
                  { label: 'Container No',  value: record.containerNo || '—'  },
                  { label: 'SCAC Code',     value: record.scacCode || '—'     },
                  { label: 'Equipment Type',value: record.equipmentType || '—'},
                  { label: 'In Yard Time',  value: record.inYardTime || '—'   },
                  { label: 'Received Time', value: record.receivedTime || '—' },
                  { label: 'Received Date', value: record.receivedDate || '—' },
                  { label: 'Source',        value: record.source              },
                ].map((f, i) => (
                  <div key={i}><p className="text-gray-400 mb-0.5">{f.label}</p><p className="font-medium text-gray-700">{f.value}</p></div>
                ))}
              </div>
            </div>
          )}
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
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${statusCls[r.invoiceStatus] ?? 'bg-gray-100 text-gray-500'}`}>{r.invoiceStatus}</span>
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
                <div className="px-4 py-2 border-t border-gray-100 text-[10px] text-gray-400">{INBOUND_CHARGE_LINE_ITEMS.length} items per page</div>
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
  const [activeTab, setActiveTab]       = useState('All')
  const [detailRecord, setDetailRecord] = useState<InboundRecord | null>(null)
  const [search, setSearch]             = useState('')
  const [customer, setCustomer]         = useState('TCL NORTH AMERICA-TCLNOR0001')
  const [facilityTags, setFacilityTags] = useState<string[]>(['Innovation'])
  const [aiExpanded, setAiExpanded]     = useState(false)

  const filtered = MOCK_DATA.filter(d => {
    if (activeTab !== 'All' && d.status !== activeTab) return false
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

  // 完整列定义（按截图顺序）
  const TABLE_HEADERS = [
    'Facility','Customer','Receipt #','Status','Rush','Title','PO #','Destination Code','Ref#',
    'Carrier','Container No','BOL','Tracking No','SCAC Code',
    'Appointment Time','In Yard Time','Received Start Time','Dock Check In Time','Dock Check Out Time',
    'Devanned Date','Equipment Type','Received Time','Received Date',
    'Shipping Instruction','InvoiceNo','Receipt Dynamic Property',
    'Source','Offload Type','Create Time','Update Time','Schedule Date',
    'Fulfillment Cost',
    'Action',
  ]

  function cellVal(row: InboundRecord, col: string): string {
    const m: Record<string, string> = {
      'Facility': row.facility, 'Customer': row.customer, 'Receipt #': row.receiptNo,
      'Status': '', 'Rush': '', 'Title': row.title, 'PO #': row.poNo,
      'Destination Code': row.destinationCode || '—', 'Ref#': row.refNo || '—',
      'Carrier': row.carrier || '—', 'Container No': row.containerNo || '—',
      'BOL': row.bol || '—', 'Tracking No': row.trackingNo || '—',
      'SCAC Code': row.scacCode || '—',
      'Appointment Time': row.appointmentTime || '—',
      'In Yard Time': row.inYardTime || '—',
      'Received Start Time': row.receivedStartTime || '—',
      'Dock Check In Time': row.dockCheckInTime || '—',
      'Dock Check Out Time': row.dockCheckOutTime || '—',
      'Devanned Date': row.devannedDate || '—',
      'Equipment Type': row.equipmentType || '—',
      'Received Time': row.receivedTime || '—',
      'Received Date': row.receivedDate || '—',
      'Shipping Instruction': row.shippingInstruction || '—',
      'InvoiceNo': row.invoiceNo || '—',
      'Receipt Dynamic Property': row.receiptDynamicProperty || '—',
      'Source': row.source || '—',
      'Offload Type': row.offloadType || '—',
      'Create Time': row.createTime || '—',
      'Update Time': row.updateTime || '—',
      'Schedule Date': row.scheduleDate || '—',
      'Fulfillment Cost': row.fulfillmentCost || '—',
    }
    return m[col] ?? '—'
  }

  return (
    <div className="p-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Inbound Inquiry</h1>
        {/* AI toggle */}
        <button onClick={() => setAiExpanded(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50">
          <Bot size={13} /> AI Analysis
        </button>
      </div>

      {/* AI banner (collapsed by default) */}
      {aiExpanded && (
        <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 rounded-xl px-4 py-3 mb-4">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
            {AI_INSIGHTS.map((insight, i) => (
              <div key={i} className="flex items-start gap-1.5">
                {insight.icon}
                <p className="text-[11px] text-gray-700 leading-snug">{insight.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Filters ── */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
        {/* Row 1: Date ranges */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          {['Created Date Range','Appointment Date Range','In Yard Date Range','Received Date Range'].map(label => (
            <div key={label}>
              <label className="block text-xs font-medium text-blue-500 mb-1.5">{label}</label>
              <div className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-400 bg-white">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {label === 'Created Date Range' ? 'Start Created Date – End Created Date'
                  : label === 'Appointment Date Range' ? 'Start Appointment Date – End Appoint...'
                  : label === 'In Yard Date Range' ? 'Start In Yard Date – End In Yard Date'
                  : 'Start Received Date – End Received Date'}
              </div>
            </div>
          ))}
        </div>

        {/* Row 2: Search By, Item Keyword, Customer, Facility */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Search By</label>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Receipt / PO / Ref / CNTR"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Item Keyword</label>
            <input type="text" placeholder="Item ID / UPC Code / AKA"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Customer<span className="text-red-500 ml-0.5">*</span></label>
            {/* Customer tag chip style */}
            <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1.5 bg-white min-h-[34px] flex-wrap">
              <span className="flex items-center gap-1 bg-gray-100 text-gray-700 text-[11px] px-1.5 py-0.5 rounded">
                TCL NORTH AMERICA-TCLNOR0001
                <button className="text-gray-400 hover:text-gray-600 ml-0.5"><X size={10} /></button>
              </span>
              <button className="text-xs text-primary-600 hover:underline ml-1">Clear All</button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Facility<span className="text-red-500 ml-0.5">*</span></label>
            <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1.5 bg-white min-h-[34px] flex-wrap">
              {facilityTags.map(tag => (
                <span key={tag} className="flex items-center gap-1 bg-gray-100 text-gray-700 text-[11px] px-1.5 py-0.5 rounded">
                  {tag}
                  <button onClick={() => setFacilityTags(prev => prev.filter(t => t !== tag))} className="text-gray-400 hover:text-gray-600 ml-0.5"><X size={10} /></button>
                </span>
              ))}
              <button className="text-xs text-primary-600 hover:underline ml-1">Clear All</button>
            </div>
          </div>
        </div>

        {/* Row 3: Title, Billing Grade, Inquiry Status */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Title</label>
            <div className="relative">
              <input type="text" placeholder="Input to search"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs pr-7 focus:outline-none focus:border-primary-400" />
              <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Billing Grade</label>
            <div className="relative">
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400 appearance-none">
                <option>All</option><option>A</option><option>B</option><option>C</option>
              </select>
              <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-blue-500 mb-1.5">Inquiry Status</label>
            <div className="relative">
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-400 appearance-none">
                <option>All</option><option>Open</option><option>Scheduled</option><option>Closed</option><option>Imported</option><option>Cancelled</option>
              </select>
              <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
          </div>
        </div>

        {/* Action row */}
        <div className="flex justify-end gap-2">
          <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <Download size={12} /> Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
            <Search size={12} /> Search
          </button>
        </div>
      </div>

      {/* ── Status Tabs ── */}
      <div className="flex items-center gap-0.5 mb-3 border-b border-gray-200">
        {STATUS_TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors -mb-px whitespace-nowrap ${
              activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab}
          </button>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50 bg-white">
            <SlidersHorizontal size={12} /> Default Layout
            <svg className="text-gray-400 ml-0.5" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <SlidersHorizontal size={12} /> Customize Table
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            Columns
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {/* checkbox */}
                <th className="w-8 py-3 px-3 sticky left-0 bg-gray-50 z-10">
                  <input type="checkbox" className="rounded border-gray-300" />
                </th>
                {/* expand arrow */}
                <th className="w-6 py-3 px-2 sticky left-8 bg-gray-50 z-10" />
                {TABLE_HEADERS.map(h => (
                  <th key={h} className="text-left py-3 px-3 text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={TABLE_HEADERS.length + 2} className="text-center py-16">
                  <Search size={28} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-sm text-gray-400">No data found</p>
                </td></tr>
              ) : filtered.map(row => (
                <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-2.5 px-3 sticky left-0 bg-white z-10">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                  </td>
                  <td className="py-2.5 px-2 sticky left-8 bg-white z-10">
                    <button onClick={() => setDetailRecord(row)}
                      className="text-gray-400 hover:text-primary-600 transition-colors">
                      <ChevronRight size={14} />
                    </button>
                  </td>
                  {/* Fixed first columns */}
                  <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap">{row.facility}</td>
                  <td className="py-2.5 px-3 font-medium text-gray-700 whitespace-nowrap">
                    <div className="text-xs leading-tight">
                      <div>TCL NORTH</div>
                      <div>AMERICA</div>
                    </div>
                  </td>
                  {/* Receipt # — 点击跳转 Inbound Receipt Entry */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <button onClick={() => navigate(`/inbound/receipt/${row.receiptNo}`)}
                      className="text-primary-600 hover:text-primary-800 hover:underline text-xs font-medium">
                      {row.receiptNo}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap"><StatusBadge status={row.status} /></td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-gray-500">
                    {row.rush ? <span className="text-[10px] bg-red-100 text-red-600 font-semibold px-1.5 py-0.5 rounded">Yes</span> : 'No'}
                  </td>
                  {/* Remaining cols */}
                  {TABLE_HEADERS.slice(6, -2).map(col => (
                    <td key={col} className="py-2.5 px-3 text-gray-500 whitespace-nowrap text-xs">
                      {col === 'Fulfillment Cost'
                        ? <span className="text-emerald-700 font-medium">{cellVal(row, col)}</span>
                        : col === 'Receipt Dynamic Property'
                        ? <span className="max-w-[120px] truncate block" title={cellVal(row, col)}>{cellVal(row, col)}</span>
                        : cellVal(row, col)
                      }
                    </td>
                  ))}
                  {/* Fulfillment Cost */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="text-emerald-700 font-medium text-xs">{row.fulfillmentCost}</span>
                  </td>
                  {/* Action */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100">
                      <MoreHorizontal size={13} />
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
