import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Download, ChevronRight, X, Bot,
  Sparkles, AlertTriangle, TrendingDown, CheckCircle2,
  Package, MoreHorizontal, FileText, SlidersHorizontal,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface ItemDetail {
  itemId: string; shortDesc: string; description: string; supplier: string
  expectedQty: number; receivedQty: number; uom: string; grade: string
}

interface InboundRecord {
  id: string
  facility: string; customer: string; receiptNo: string; status: string; rush: boolean
  title: string; poNo: string; fulfillmentCost: string; destinationCode: string; refNo: string
  carrier: string; containerNo: string; bol: string; trackingNo: string; scacCode: string
  appointmentTime: string; inYardTime: string; receivedStartTime: string
  dockCheckInTime: string; dockCheckOutTime: string; devannedDate: string
  equipmentType: string; receivedTime: string; receivedDate: string
  shippingInstruction: string; invoiceNo: string; receiptDynamicProperty: string
  source: string; offloadType: string; createTime: string; updateTime: string; scheduleDate: string
  items: ItemDetail[]
}

const STATUS_TABS = ['All', 'Open', 'Scheduled', 'Daily Received', 'MTD Received']

// ─── Inbound list columns (exact order per requirement) ──────────────────────
const INBOUND_COLS: { key: keyof InboundRecord | '_receipt' | '_status' | '_rush' | '_action'; label: string }[] = [
  { key: 'facility',               label: 'Facility' },
  { key: 'customer',               label: 'Customer' },
  { key: '_receipt',               label: 'Receipt #' },
  { key: '_status',                label: 'Status' },
  { key: '_rush',                  label: 'Rush' },
  { key: 'title',                  label: 'Title' },
  { key: 'poNo',                   label: 'PO #' },
  { key: 'fulfillmentCost',        label: 'Fulfillment Cost' },
  { key: 'destinationCode',        label: 'Destination Code' },
  { key: 'refNo',                  label: 'Ref.#' },
  { key: 'carrier',                label: 'Carrier' },
  { key: 'containerNo',            label: 'Container No' },
  { key: 'bol',                    label: 'BOL' },
  { key: 'trackingNo',             label: 'Tracking No' },
  { key: 'scacCode',               label: 'SCAC Code' },
  { key: 'appointmentTime',        label: 'Appointment Time' },
  { key: 'inYardTime',             label: 'In Yard Time' },
  { key: 'receivedStartTime',      label: 'Received Start Time' },
  { key: 'dockCheckInTime',        label: 'Dock Check In Time' },
  { key: 'dockCheckOutTime',       label: 'Dock Check Out Time' },
  { key: 'devannedDate',           label: 'Devanned Date' },
  { key: 'equipmentType',          label: 'Equipment Type' },
  { key: 'receivedTime',           label: 'Received Time' },
  { key: 'receivedDate',           label: 'Received Date' },
  { key: 'shippingInstruction',    label: 'Shipping Instruction' },
  { key: 'invoiceNo',              label: 'InvoiceNo' },
  { key: 'receiptDynamicProperty', label: 'Receipt Dynamic Property' },
  { key: 'source',                 label: 'Source' },
  { key: 'offloadType',            label: 'Offload Type' },
  { key: 'createTime',             label: 'Create Time' },
  { key: 'updateTime',             label: 'Update Time' },
  { key: 'scheduleDate',           label: 'Schedule Date' },
  { key: '_action',                label: 'Action' },
]

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_DATA: InboundRecord[] = [
  {
    id:'1', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12337', status:'Cancelled', rush:false,
    title:'TCL NORTH AMERICA', poNo:'UI005316-backorder-1', fulfillmentCost:'—', destinationCode:'', refNo:'PKC0004104',
    carrier:'UNKN', containerNo:'', bol:'', trackingNo:'', scacCode:'',
    appointmentTime:'', inYardTime:'', receivedStartTime:'', dockCheckInTime:'', dockCheckOutTime:'',
    devannedDate:'', equipmentType:'', receivedTime:'', receivedDate:'',
    shippingInstruction:'', invoiceNo:'', receiptDynamicProperty:'[object Object]',
    source:'PUBLIC_API', offloadType:'', createTime:'2026-06-25 00:18:30', updateTime:'2026-06-25 09:38:39', scheduleDate:'',
    items:[{itemId:'02-32-00009', shortDesc:'02-32-00009', description:'Stock item', supplier:'Uline Inc.', expectedQty:1, receivedQty:0, uom:'EA', grade:'-'}],
  },
  {
    id:'2', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12336', status:'Cancelled', rush:false,
    title:'TCL NORTH AMERICA', poNo:'UI005135-backorder-1', fulfillmentCost:'—', destinationCode:'', refNo:'PRO0003993',
    carrier:'UNKN', containerNo:'', bol:'', trackingNo:'', scacCode:'',
    appointmentTime:'', inYardTime:'', receivedStartTime:'', dockCheckInTime:'', dockCheckOutTime:'',
    devannedDate:'', equipmentType:'', receivedTime:'', receivedDate:'',
    shippingInstruction:'', invoiceNo:'', receiptDynamicProperty:'[object Object]',
    source:'PUBLIC_API', offloadType:'', createTime:'2026-06-25 00:18:28', updateTime:'2026-06-25 09:38:57', scheduleDate:'',
    items:[{itemId:'TCL-TV32', shortDesc:'32" TV', description:'32-inch Smart TV', supplier:'TCL MFG', expectedQty:10, receivedQty:0, uom:'EA', grade:'-'}],
  },
  {
    id:'3', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12335', status:'Cancelled', rush:false,
    title:'TCL NORTH AMERICA', poNo:'UI004968-backorder-1', fulfillmentCost:'—', destinationCode:'', refNo:'PRO0003869',
    carrier:'UNKN', containerNo:'', bol:'', trackingNo:'', scacCode:'',
    appointmentTime:'', inYardTime:'', receivedStartTime:'', dockCheckInTime:'', dockCheckOutTime:'',
    devannedDate:'', equipmentType:'', receivedTime:'', receivedDate:'',
    shippingInstruction:'', invoiceNo:'', receiptDynamicProperty:'[object Object]',
    source:'PUBLIC_API', offloadType:'', createTime:'2026-06-25 00:18:26', updateTime:'2026-06-25 09:39:20', scheduleDate:'',
    items:[{itemId:'TCL-TV43', shortDesc:'43" TV', description:'43-inch Smart TV', supplier:'TCL MFG', expectedQty:8, receivedQty:0, uom:'EA', grade:'-'}],
  },
  {
    id:'4', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12270', status:'Closed', rush:false,
    title:'TCL NORTH AMERICA', poNo:'US0226012300042', fulfillmentCost:'$45.00', destinationCode:'DC-01', refNo:'DNUS56012300021',
    carrier:'FedEx Freight', containerNo:'CONT-20240112', bol:'BOL-82711001', trackingNo:'799113916923', scacCode:'FXFE',
    appointmentTime:'2026-01-23 09:00', inYardTime:'2026-01-23 10:31:15', receivedStartTime:'2026-01-23 10:35:00',
    dockCheckInTime:'2026-01-23 10:31:15', dockCheckOutTime:'2026-01-23 14:20:00',
    devannedDate:'2026-01-23', equipmentType:'53\' Dry Van', receivedTime:'2026-01-23 14:00:00', receivedDate:'01/23/26',
    shippingInstruction:'Standard Receiving', invoiceNo:'INV-20240123', receiptDynamicProperty:'[object Object]',
    source:'EDI', offloadType:'Live Unload', createTime:'2026-01-23 10:31:15', updateTime:'2026-03-07 17:44:25', scheduleDate:'2026-01-23 00:00:00',
    items:[
      {itemId:'TCL-55Q5', shortDesc:'55" QLED', description:'55-inch QLED 4K Smart TV', supplier:'TCL MFG', expectedQty:20, receivedQty:20, uom:'EA', grade:'A'},
      {itemId:'TCL-65Q7', shortDesc:'65" QLED', description:'65-inch QLED 4K Smart TV', supplier:'TCL MFG', expectedQty:12, receivedQty:12, uom:'EA', grade:'A'},
    ],
  },
  {
    id:'5', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12269', status:'Closed', rush:false,
    title:'TCL NORTH AMERICA', poNo:'US0226012300041', fulfillmentCost:'$62.50', destinationCode:'DC-01', refNo:'DNUS56012300020',
    carrier:'XPO Logistics', containerNo:'CONT-20240111', bol:'BOL-82711002', trackingNo:'176500001006660', scacCode:'XPOL',
    appointmentTime:'2026-01-23 10:00', inYardTime:'2026-01-23 10:31:14', receivedStartTime:'2026-01-23 10:40:00',
    dockCheckInTime:'2026-01-23 10:31:14', dockCheckOutTime:'2026-01-23 15:10:00',
    devannedDate:'2026-01-23', equipmentType:'53\' Dry Van', receivedTime:'2026-01-23 15:00:00', receivedDate:'01/23/26',
    shippingInstruction:'Standard Receiving', invoiceNo:'INV-20240123B', receiptDynamicProperty:'[object Object]',
    source:'EDI', offloadType:'Live Unload', createTime:'2026-01-23 10:31:14', updateTime:'2026-03-07 17:44:25', scheduleDate:'2026-01-23 00:00:00',
    items:[
      {itemId:'TCL-75Q7', shortDesc:'75" QLED', description:'75-inch QLED 4K Smart TV', supplier:'TCL MFG', expectedQty:8, receivedQty:8, uom:'EA', grade:'A'},
      {itemId:'TCL-85X9', shortDesc:'85" Mini LED', description:'85-inch Mini LED 4K Smart TV', supplier:'TCL MFG', expectedQty:4, receivedQty:4, uom:'EA', grade:'A'},
    ],
  },
  {
    id:'6', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12265', status:'Closed', rush:false,
    title:'TCL NORTH AMERICA', poNo:'US0226011400035', fulfillmentCost:'$38.75', destinationCode:'', refNo:'DNUS56011400066',
    carrier:'Old Dominion', containerNo:'', bol:'BOL-91234550', trackingNo:'OD98765432', scacCode:'ODFL',
    appointmentTime:'2026-01-14 08:00', inYardTime:'2026-01-14 09:15:00', receivedStartTime:'2026-01-14 09:20:00',
    dockCheckInTime:'2026-01-14 09:15:00', dockCheckOutTime:'2026-01-14 12:30:00',
    devannedDate:'2026-01-14', equipmentType:'28\' Pup', receivedTime:'2026-01-14 12:00:00', receivedDate:'01/14/26',
    shippingInstruction:'Fragile - Handle With Care', invoiceNo:'INV-20240114', receiptDynamicProperty:'[object Object]',
    source:'EDI', offloadType:'Drop & Hook', createTime:'2026-01-14 09:30:00', updateTime:'2026-03-07 17:44:25', scheduleDate:'',
    items:[
      {itemId:'TCL-32S5', shortDesc:'32" S5', description:'32-inch Smart TV', supplier:'TCL MFG', expectedQty:40, receivedQty:40, uom:'EA', grade:'A'},
    ],
  },
  {
    id:'7', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12260', status:'Cancelled', rush:false,
    title:'TCL NORTH AMERICA', poNo:'US0225123100002', fulfillmentCost:'—', destinationCode:'', refNo:'DNUS55123100002',
    carrier:'', containerNo:'', bol:'', trackingNo:'', scacCode:'',
    appointmentTime:'', inYardTime:'', receivedStartTime:'', dockCheckInTime:'', dockCheckOutTime:'',
    devannedDate:'', equipmentType:'', receivedTime:'', receivedDate:'',
    shippingInstruction:'', invoiceNo:'', receiptDynamicProperty:'[object Object]',
    source:'EDI', offloadType:'', createTime:'2025-12-31 09:00:00', updateTime:'2026-03-07 17:44:25', scheduleDate:'',
    items:[{itemId:'TCL-43P7', shortDesc:'43" P7', description:'43-inch Smart TV', supplier:'TCL MFG', expectedQty:15, receivedQty:0, uom:'EA', grade:'-'}],
  },
  {
    id:'8', facility:'Innovation', customer:'TCL NORTH AMERICA', receiptNo:'RN-12259', status:'Cancelled', rush:false,
    title:'TCL NORTH AMERICA', poNo:'US0225122900163', fulfillmentCost:'—', destinationCode:'', refNo:'DNUS55122900035',
    carrier:'', containerNo:'', bol:'', trackingNo:'', scacCode:'',
    appointmentTime:'', inYardTime:'', receivedStartTime:'', dockCheckInTime:'', dockCheckOutTime:'',
    devannedDate:'', equipmentType:'', receivedTime:'', receivedDate:'',
    shippingInstruction:'', invoiceNo:'', receiptDynamicProperty:'[object Object]',
    source:'EDI', offloadType:'', createTime:'2025-12-29 08:00:00', updateTime:'2026-03-07 17:44:25', scheduleDate:'',
    items:[{itemId:'TCL-50P7', shortDesc:'50" P7', description:'50-inch Smart TV', supplier:'TCL MFG', expectedQty:10, receivedQty:0, uom:'EA', grade:'-'}],
  },
]

// ─── Charge Line Item data ────────────────────────────────────────────────────
const CHARGE_LINES = [
  { chargeLineId:'CLN-1001', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly',                 uom:'Large Bin',  priceOrMarkup:'$4.000',   qty:2,    amount:'$8.00'      },
  { chargeLineId:'CLN-1002', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;REGULAR PALLET',  uom:'Pallet',     priceOrMarkup:'$9.000',   qty:2477, amount:'$22,293.00' },
  { chargeLineId:'CLN-1003', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;OVERSIZED PALLET', uom:'Pallet',     priceOrMarkup:'$11.700',  qty:9,    amount:'$105.30'    },
  { chargeLineId:'CLN-1004', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;REGULAR PALLET',  uom:'Rack',       priceOrMarkup:'$9.000',   qty:359,  amount:'$3,231.00'  },
  { chargeLineId:'CLN-1005', invoiceNo:'INV-20240123', invoiceType:'Fulfillment', invoiceStatus:'Invoiced', itemName:'Pick & Pack',        description:'Standard Pick & Pack Fee Per Unit',               uom:'EA',         priceOrMarkup:'$0.450',   qty:1,    amount:'$0.45'      },
  { chargeLineId:'CLN-1006', invoiceNo:'INV-20240123', invoiceType:'Transport',   invoiceStatus:'Invoiced', itemName:'Base Freight',       description:'Base LTL Freight Charge',                         uom:'Shipment',   priceOrMarkup:'$87.000',  qty:1,    amount:'$87.00'     },
  { chargeLineId:'CLN-1007', invoiceNo:'—',            invoiceType:'Transport',   invoiceStatus:'Pending',  itemName:'Fuel Surcharge',     description:'Standard Fuel Surcharge',                         uom:'Shipment',   priceOrMarkup:'$14.350',  qty:1,    amount:'$14.35'     },
]

const STATUS_CLS: Record<string, string> = {
  Invoiced:'bg-emerald-100 text-emerald-700', Pending:'bg-amber-100 text-amber-700',
  Draft:'bg-gray-100 text-gray-500', Cancelled:'bg-red-100 text-red-600',
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    'Open':'bg-blue-100 text-blue-700', 'Scheduled':'bg-violet-100 text-violet-700',
    'Daily Received':'bg-emerald-100 text-emerald-700', 'MTD Received':'bg-teal-100 text-teal-700',
    'Closed':'bg-gray-100 text-gray-500', 'Imported':'bg-indigo-100 text-indigo-700',
    'Cancelled':'bg-red-100 text-red-600', 'Exception':'bg-orange-100 text-orange-700',
  }
  return <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${cls[status] ?? 'bg-gray-100 text-gray-500'}`}>{status}</span>
}

// ─── Item Level Details Modal ─────────────────────────────────────────────────
function ItemLevelModal({ record, onClose }: { record: InboundRecord; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'item_lines' | 'charge_line_item'>('item_lines')

  // 截图中的 Item Lines 列（首字母大写）
  const itemCols = [
    'Item Id', 'Short Description', 'Description', 'Supplier', 'Lot #', 'Expiration Date', 'Grade',
    'Expected Qty', 'Expected BaseQty', 'Expected UOM',
    'Received Qty', 'Received BaseQty', 'Received UOM',
    'Expected Total CFT', 'Received Total CFT',
  ]

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">Item Level Details - Receipt: {record.receiptNo}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400">
            <X size={18} className="text-gray-600" strokeWidth={1.5} />
          </button>
        </div>

        {/* Sub header — purple style matching screenshot */}
        <div className="px-6 pt-3 pb-2">
          <div className="border border-gray-200 rounded-lg px-4 py-3">
            <p className="text-xs font-semibold text-primary-700 underline">Item Level Details</p>
            <p className="text-[11px] text-primary-500 mt-0.5">
              Receipt: {record.receiptNo} | Title: {record.title} ({record.customer})
            </p>

            {/* Tabs */}
            <div className="flex items-center gap-1 mt-3 border-b border-gray-200">
              {([
                { key: 'item_lines',       label: 'Item Lines' },
                { key: 'charge_line_item', label: 'Charge Line Item' },
              ] as { key: 'item_lines' | 'charge_line_item'; label: string }[]).map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors -mb-px rounded-t ${
                    activeTab === t.key
                      ? 'border-primary-600 text-primary-600 bg-primary-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}>
                  {t.label}
                </button>
              ))}
              <div className="ml-auto pb-1">
                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
                  <FileText size={11} /> Print PDF
                </button>
              </div>
            </div>

            {/* Content area */}
            <div className="overflow-x-auto mt-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>

              {/* Item Lines */}
              {activeTab === 'item_lines' && (
                <table className="text-xs border-collapse min-w-max">
                  <thead>
                    <tr className="border-b border-gray-200">
                      {itemCols.map(h => (
                        <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600 whitespace-nowrap border-r border-gray-100 last:border-0 text-[10px]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {record.items.map((item, i) => (
                      <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-medium text-gray-800 whitespace-nowrap border-r border-gray-100">{item.itemId}</td>
                        <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.shortDesc}</td>
                        <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100 max-w-[180px] truncate">{item.description}</td>
                        <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.supplier}</td>
                        <td className="py-2.5 px-3 text-gray-400 whitespace-nowrap border-r border-gray-100">-</td>
                        <td className="py-2.5 px-3 text-gray-400 whitespace-nowrap border-r border-gray-100">-</td>
                        <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap border-r border-gray-100">{item.grade}</td>
                        <td className="py-2.5 px-3 text-gray-800 font-medium whitespace-nowrap border-r border-gray-100">{item.expectedQty}</td>
                        <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap border-r border-gray-100">{item.expectedQty}</td>
                        <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.uom}</td>
                        <td className={`py-2.5 px-3 font-semibold whitespace-nowrap border-r border-gray-100 ${item.receivedQty < item.expectedQty ? 'text-orange-600' : 'text-emerald-600'}`}>{item.receivedQty}</td>
                        <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap border-r border-gray-100">{item.receivedQty}</td>
                        <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100">{item.uom}</td>
                        <td className="py-2.5 px-3 text-gray-400 whitespace-nowrap border-r border-gray-100">-</td>
                        <td className="py-2.5 px-3 text-gray-400 whitespace-nowrap">-</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Charge Line Item */}
              {activeTab === 'charge_line_item' && (
                <table className="text-xs border-collapse min-w-max w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      {['Charge Line Id','Invoice #','Invoice Type','Invoice Status','Item Name','Description','UOM','Price Or Markup','Qty','Amount'].map(h => (
                        <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600 text-[10px] whitespace-nowrap border-r border-gray-100 last:border-0">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {CHARGE_LINES.map((r, i) => (
                      <tr key={i} className="hover:bg-gray-50/60">
                        <td className="py-2.5 px-3 font-mono text-gray-700 border-r border-gray-100">{r.chargeLineId}</td>
                        <td className="py-2.5 px-3 text-gray-500 border-r border-gray-100">{r.invoiceNo}</td>
                        <td className="py-2.5 px-3 text-gray-600 border-r border-gray-100">{r.invoiceType}</td>
                        <td className="py-2.5 px-3 border-r border-gray-100">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${STATUS_CLS[r.invoiceStatus] ?? 'bg-gray-100 text-gray-500'}`}>{r.invoiceStatus}</span>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-gray-800 border-r border-gray-100">{r.itemName}</td>
                        <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap border-r border-gray-100" title={r.description}>{r.description}</td>
                        <td className="py-2.5 px-3 text-gray-600 border-r border-gray-100">{r.uom}</td>
                        <td className="py-2.5 px-3 font-medium text-gray-700 border-r border-gray-100">{r.priceOrMarkup}</td>
                        <td className="py-2.5 px-3 text-gray-700 border-r border-gray-100">{r.qty.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-semibold text-gray-800">{r.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {/* horizontal scrollbar hint */}
          </div>
        </div>
        <div className="px-6 py-3" />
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
  const [aiExpanded, setAiExpanded]     = useState(false)
  const [facilityTags, setFacilityTags] = useState<string[]>(['Innovation'])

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

  function cellVal(row: InboundRecord, key: string): string {
    const m: Record<string, string> = {
      facility: row.facility, customer: row.customer, receiptNo: row.receiptNo,
      status: '', rush: '', title: row.title, poNo: row.poNo,
      fulfillmentCost: row.fulfillmentCost || '—', destinationCode: row.destinationCode || '—',
      refNo: row.refNo || '—', carrier: row.carrier || '—', containerNo: row.containerNo || '—',
      bol: row.bol || '—', trackingNo: row.trackingNo || '—', scacCode: row.scacCode || '—',
      appointmentTime: row.appointmentTime || '—', inYardTime: row.inYardTime || '—',
      receivedStartTime: row.receivedStartTime || '—', dockCheckInTime: row.dockCheckInTime || '—',
      dockCheckOutTime: row.dockCheckOutTime || '—', devannedDate: row.devannedDate || '—',
      equipmentType: row.equipmentType || '—', receivedTime: row.receivedTime || '—',
      receivedDate: row.receivedDate || '—', shippingInstruction: row.shippingInstruction || '—',
      invoiceNo: row.invoiceNo || '—', receiptDynamicProperty: row.receiptDynamicProperty || '—',
      source: row.source || '—', offloadType: row.offloadType || '—',
      createTime: row.createTime || '—', updateTime: row.updateTime || '—',
      scheduleDate: row.scheduleDate || '—',
    }
    return m[key] ?? '—'
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Inbound Inquiry</h1>
        <button onClick={() => setAiExpanded(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50">
          <Bot size={13} /><Sparkles size={11} /> AI Analysis
        </button>
      </div>

      {aiExpanded && (
        <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 rounded-xl px-4 py-3 mb-4 grid grid-cols-2 gap-x-6 gap-y-1.5">
          <div className="flex items-start gap-1.5"><AlertTriangle size={12} className="text-amber-400 mt-0.5 shrink-0" /><p className="text-[11px] text-gray-700">3 Cancelled receipts via PUBLIC_API — verify if re-import is needed.</p></div>
          <div className="flex items-start gap-1.5"><TrendingDown size={12} className="text-red-400 mt-0.5 shrink-0" /><p className="text-[11px] text-gray-700">RN-12260, RN-12259 Cancelled with no Received Time.</p></div>
          <div className="flex items-start gap-1.5"><CheckCircle2 size={12} className="text-emerald-400 mt-0.5 shrink-0" /><p className="text-[11px] text-gray-700">2 receipts (RN-12270, RN-12269) Closed with EDI source, 100% received.</p></div>
          <div className="flex items-start gap-1.5"><Package size={12} className="text-blue-400 mt-0.5 shrink-0" /><p className="text-[11px] text-gray-700">Fulfillment costs available for Closed receipts. Total: $146.25.</p></div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
        <div className="grid grid-cols-4 gap-4 mb-4">
          {['Created Date Range','Appointment Date Range','In Yard Date Range','Received Date Range'].map(label => (
            <div key={label}>
              <label className="block text-xs font-medium text-blue-500 mb-1.5">{label}</label>
              <div className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-400 cursor-pointer hover:border-gray-300">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Start — End
              </div>
            </div>
          ))}
        </div>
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
            <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1.5 bg-white min-h-[34px] flex-wrap">
              <span className="flex items-center gap-1 bg-gray-100 text-gray-700 text-[11px] px-1.5 py-0.5 rounded">
                TCL NORTH AMERICA-TCLNOR0001
                <button className="text-gray-400 hover:text-gray-600 ml-0.5"><X size={9} /></button>
              </span>
              <button className="text-xs text-primary-600 hover:underline ml-1">Clear All</button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Facility<span className="text-red-500 ml-0.5">*</span></label>
            <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1.5 bg-white min-h-[34px] flex-wrap">
              {facilityTags.map(tag => (
                <span key={tag} className="flex items-center gap-1 bg-gray-100 text-gray-700 text-[11px] px-1.5 py-0.5 rounded">
                  {tag}<button onClick={() => setFacilityTags(p => p.filter(t => t !== tag))} className="text-gray-400 hover:text-gray-600 ml-0.5"><X size={9} /></button>
                </span>
              ))}
              <button className="text-xs text-primary-600 hover:underline ml-1">Clear All</button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Title</label>
            <div className="relative">
              <input type="text" placeholder="Input to search" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs pr-7 focus:outline-none focus:border-primary-400" />
              <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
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
        <div className="flex justify-end gap-2">
          <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">
            <Download size={12} /> Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
            <Search size={12} /> Search
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-0.5 mb-3 border-b border-gray-200">
        {STATUS_TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors -mb-px whitespace-nowrap ${
              activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab}
            <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
              activeTab === tab ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-400'
            }`}>{counts[tab] ?? 0}</span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-3">
        <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50 bg-white">
          <SlidersHorizontal size={12} /> Default Layout
          <svg className="text-gray-400 ml-0.5" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50"><SlidersHorizontal size={12} /> Customize Table</button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50">Columns</button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="text-xs" style={{ minWidth: 'max-content', width: '100%' }}>
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="py-3 px-3 w-8 sticky left-0 bg-gray-50 z-10">
                  <input type="checkbox" className="rounded border-gray-300" />
                </th>
                <th className="py-3 px-2 w-6 sticky left-8 bg-gray-50 z-10" />
                {INBOUND_COLS.map(col => (
                  <th key={col.key} className="text-left py-3 px-3 font-semibold text-gray-500 tracking-wider whitespace-nowrap text-[10px]">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={INBOUND_COLS.length + 2} className="text-center py-16 text-gray-400">No data found</td></tr>
              ) : filtered.map(row => (
                <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-2.5 px-3 sticky left-0 bg-white z-10">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-400" />
                  </td>
                  <td className="py-2.5 px-2 sticky left-8 bg-white z-10">
                    <button onClick={() => setDetailRecord(row)} className="text-gray-400 hover:text-primary-600 transition-colors">
                      <ChevronRight size={14} />
                    </button>
                  </td>
                  {INBOUND_COLS.map(col => {
                    if (col.key === '_receipt') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                        <button onClick={() => navigate(`/inbound/receipt/${row.receiptNo}`)}
                          className="text-primary-600 hover:text-primary-800 hover:underline font-medium">
                          {row.receiptNo}
                        </button>
                      </td>
                    )
                    if (col.key === '_status') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap"><StatusBadge status={row.status} /></td>
                    )
                    if (col.key === '_rush') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap text-gray-500">
                        {row.rush ? <span className="text-[10px] bg-red-100 text-red-600 font-semibold px-1.5 py-0.5 rounded">Yes</span> : 'No'}
                      </td>
                    )
                    if (col.key === '_action') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                        <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"><MoreHorizontal size={13} /></button>
                      </td>
                    )
                    if (col.key === 'fulfillmentCost') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap font-medium text-emerald-700">
                        {cellVal(row, col.key)}
                      </td>
                    )
                    if (col.key === 'receiptDynamicProperty') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap text-gray-500 max-w-[120px] truncate" title={cellVal(row, col.key)}>
                        {cellVal(row, col.key)}
                      </td>
                    )
                    return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap text-gray-600">
                        {cellVal(row, String(col.key))}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-xs text-gray-500">
          <span>0 of {filtered.length} row(s) selected.</span>
          <div className="flex items-center gap-3">
            <span>Rows per page: <select className="border-none outline-none bg-transparent font-medium text-gray-700 ml-1"><option>10</option><option>20</option><option>50</option></select></span>
            <span>Page 1 of {Math.max(1, Math.ceil(filtered.length / 10))}</span>
            <div className="flex items-center gap-1">
              {['«','‹','›','»'].map(a => <button key={a} className="w-6 h-6 rounded border border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-400 text-[11px]">{a}</button>)}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {detailRecord && <ItemLevelModal record={detailRecord} onClose={() => setDetailRecord(null)} />}
    </div>
  )
}
