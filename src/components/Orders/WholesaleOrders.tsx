import { useState, useRef, useEffect } from 'react'
import {
  Search, Eye, EyeOff, Download, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip as RechartTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  ResponsiveContainer,
} from 'recharts'

// ─── Types ────────────────────────────────────────────────────────────────────
interface WholesaleRow {
  facility: string
  orderNo: string
  proNo: string
  referenceNo: string
  poNo: string
  appointmentDate: string
  appointmentTime: string
  scheduledDate: string
  orderedDate: string
  requestedDate: string
  shippedDate: string
  carrierId: string
  scac: string
  status: string
  loadNo: string
  missAppt: string
  equipType: string
  scacCode: string
  freightTerm: string
  retailerName: string
  shipToAddress: string
  soldToName: string
  soldToAddress: string
  freightBillName: string
  orderCreatedBy: string
  itemId: string
  description: string
  supplierId: string
  orderedQty: number
  shippedQty: number
  uom: string
  shippedCuFt: number
  unit: string
  cubicFeet: number
  shippedCubicFeet: number
  orderedWeight: number
  weight: number
  pallets: number
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const MOCK_ROWS: WholesaleRow[] = [
  { facility:'Valleyview', orderNo:'DN-3453236', proNo:'97826310',   referenceNo:'DNUS61110001179', poNo:'NAI110526', appointmentDate:'2026-11-27', appointmentTime:'10:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'XPO LOGISTICS FREIGHT INC', scac:'-', status:'SHIPPED', loadNo:'LD9157211 SP BOL', missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'NATURAL AIR INC.',  shipToAddress:'1734 FLORADALE AVE...', soldToName:'NATURAL AIR INC.',  soldToAddress:'1522 KURTZ AVE Los A...', freightBillName:'-', orderCreatedBy:'-', itemId:'H18DTHU1XAE', description:'H18DTHU1XAE', supplierId:'-', orderedQty:10,  shippedQty:10,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-3453037', proNo:'5044194',    referenceNo:'DNUS61110001178', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'12:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31480-08286',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H48AHH18XAE', description:'H48AHH18XAE', supplierId:'-', orderedQty:14,  shippedQty:14,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-3453037', proNo:'5044194',    referenceNo:'DNUS61110001178', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'12:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31480-08286',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H18CSHU1XAE', description:'H18CSHU1XAE', supplierId:'-', orderedQty:30,  shippedQty:30,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-3453037', proNo:'5044194',    referenceNo:'DNUS61110001178', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'12:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31480-08286',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H24DTHU1XAE', description:'H24DTHU1XAE', supplierId:'-', orderedQty:34,  shippedQty:34,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-3453037', proNo:'5044194',    referenceNo:'DNUS61110001178', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'12:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31480-08286',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H12CSHU1XAE', description:'H12CSHU1XAE', supplierId:'-', orderedQty:27,  shippedQty:27,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-3453036', proNo:'5044194',    referenceNo:'DNUS61110001177', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'12:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31480-08286',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'75QS1K',      description:'75QS1K',      supplierId:'-', orderedQty:10,  shippedQty:10,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0.71 },
  { facility:'Valleyview', orderNo:'DN-3453036', proNo:'5044194',    referenceNo:'DNUS61110001177', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'12:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31480-08286',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'55QS1K',      description:'55QS1K',      supplierId:'-', orderedQty:19,  shippedQty:19,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:1.05 },
  { facility:'Valleyview', orderNo:'DN-3451919', proNo:'5044193',    referenceNo:'DNUS61110001161', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'11:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31412-52852',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H12W4MW',     description:'H12W4MW',     supplierId:'-', orderedQty:102, shippedQty:102, uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-3451918', proNo:'5044193',    referenceNo:'DNUS61110001160', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'11:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31412-52852',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'NS-65F501NA24', description:'NS-65F501NA24', supplierId:'-', orderedQty:92, shippedQty:92, uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:5.75 },
  { facility:'Valleyview', orderNo:'DN-3451920', proNo:'5044192',    referenceNo:'DNUS61110001162', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'10:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'AJC Freight Solutions',    scac:'-', status:'SHIPPED', loadNo:'31472-21333',   missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H12W4MW',     description:'H12W4MW',     supplierId:'-', orderedQty:240, shippedQty:240, uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-344072',  proNo:'6531354428', referenceNo:'DNUS61104000002', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'09:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'ROADRUNNER FREIGHT SYSTEMS, INC', scac:'-', status:'SHIPPED', loadNo:'LD9129834 SP BOL', missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA', shipToAddress:'6401 Westline Dr. Hous...', soldToName:'-', soldToAddress:'-', freightBillName:'-', orderCreatedBy:'-', itemId:'65QM5K',  description:'65QM5K',  supplierId:'-', orderedQty:20,  shippedQty:20,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:1.25 },
  { facility:'Valleyview', orderNo:'DN-344072',  proNo:'6531354428', referenceNo:'DNUS61104000002', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'09:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'ROADRUNNER FREIGHT SYSTEMS, INC', scac:'-', status:'SHIPPED', loadNo:'LD9129834 SP BOL', missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA', shipToAddress:'6401 Westline Dr. Hous...', soldToName:'-', soldToAddress:'-', freightBillName:'-', orderCreatedBy:'-', itemId:'75QS1K',  description:'75QS1K',  supplierId:'-', orderedQty:2,   shippedQty:2,   uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0.14 },
  { facility:'Valleyview', orderNo:'DN-52/304',  proNo:'5043623',    referenceNo:'DNUS61102000008', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'09:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'Armstrong Transport Group', scac:'-', status:'SHIPPED', loadNo:'4816/55',        missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H09S8H23BPE', description:'H09S8H23BPE', supplierId:'-', orderedQty:135, shippedQty:135, uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-52/304',  proNo:'5043623',    referenceNo:'DNUS61102000008', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'09:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'Armstrong Transport Group', scac:'-', status:'SHIPPED', loadNo:'4816/55',        missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H12D1HU1XAE', description:'H12D1HU1XAE', supplierId:'-', orderedQty:193, shippedQty:193, uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-52/304',  proNo:'5043623',    referenceNo:'DNUS61102000008', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'09:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'Armstrong Transport Group', scac:'-', status:'SHIPPED', loadNo:'4816/55',        missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H09S8H23BPE', description:'H09S8H23BPE', supplierId:'-', orderedQty:12,  shippedQty:12,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
  { facility:'Valleyview', orderNo:'DN-343/255',  proNo:'5043557',   referenceNo:'DNUS61102000315', poNo:'-',         appointmentDate:'2026-11-27', appointmentTime:'13:00', scheduledDate:'2026-11-27', orderedDate:'2026-11-27', requestedDate:'2026-11-27', shippedDate:'2026-11-27', carrierId:'Armstrong Transport Group', scac:'-', status:'SHIPPED', loadNo:'4817/57',        missAppt:'-', equipType:'-', scacCode:'-', freightTerm:'PREPAID', retailerName:'TCL NORTH AMERICA',  shipToAddress:'5690 Industrial Pkwy S...', soldToName:'-',              soldToAddress:'-',                      freightBillName:'-', orderCreatedBy:'-', itemId:'H18S8H22XPC', description:'H18S8H22XPC', supplierId:'-', orderedQty:42,  shippedQty:42,  uom:'EA', shippedCuFt:0, unit:'EA', cubicFeet:0, shippedCubicFeet:0, orderedWeight:0, weight:0, pallets:0 },
]

// ─── Chart data ───────────────────────────────────────────────────────────────
const CARRIER_PIE = [
  { name: 'XPO LOGISTICS FREIGHT INC',        value: 8,  color: '#7c3aed' },
  { name: 'AJC Freight Solutions',             value: 22, color: '#a78bfa' },
  { name: 'ROADRUNNER FREIGHT SYSTEMS, INC',   value: 6,  color: '#c4b5fd' },
  { name: 'Armstrong Transport Group, LLC',    value: 4,  color: '#ddd6fe' },
  { name: 'ARMSTRONG TRANSPORT GROUP INC',     value: 5,  color: '#ede9fe' },
  { name: 'CrossCountry Freight Solutions',    value: 3,  color: '#f5f3ff' },
  { name: 'CENTRAL TRANSPORT INC',             value: 7,  color: '#8b5cf6' },
  { name: 'ESTSE EXPRESS',                     value: 2,  color: '#6d28d9' },
  { name: 'Conway/XPO Trucking',               value: 3,  color: '#5b21b6' },
  { name: 'Walmart Post',                      value: 2,  color: '#4c1d95' },
  { name: 'CENTRAL TRANSPORT, INC',            value: 3,  color: '#3730a3' },
  { name: 'Armstrong Transport Group',         value: 3,  color: '#312e81' },
]
const FACILITY_BAR = [
  { name: 'Buena Park', shippedQty: 65, orderCount: 8800 },
]

const CUSTOMERS = ['TCL NORTH AMERICA', 'VIZIO', 'SAMSUNG', 'LG ELECTRONICS']
const FACILITIES = ['Valley View', 'Buena Park', 'Ontario, CA', 'Houston, TX']
const CATEGORIES = ['OrderNo', 'ProNo', 'ReferenceNo']

const PAGE_SIZE = 15

// ─── Col groups ──────────────────────────────────────────────────────────────
const COL_GROUPS = [
  { label: 'Order Info', cols: ['Facility','OrderNo','ProNo','ReferenceNo','PONo','AppointmentDate','AppointmentTime','ScheduledDate','OrderedDate','RequestedDate','ShippedDate','CarrierID'] },
  { label: 'Shipment Info', cols: ['CarrierID','SCAC','Status','LoadNo','MissAppointment','Equipment Type','SCAC Code','Freight Term','Retailer Name','Ship To Address'] },
  { label: 'Sold To / Bill Info', cols: ['Ship To Address','Sold To Name','Sold To Address','Freight Bill To Name','Order Created By'] },
  { label: 'Item Info', cols: ['ItemID','Description','SupplierID','OrderedQty','ShippedQty','UOM','ShippedCuFt','Unit','CubicFeet','ShippedCubicFeet','OrderedWeight','Weight','Pallets'] },
]

export default function WholesaleOrders() {
  const [showCharts, setShowCharts] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [customer, setCustomer] = useState('TCL NORTH AMERICA')
  const [facility, setFacility] = useState('Valley View')
  const [category, setCategory] = useState('')
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const [dateRange] = useState('2026/7/1 - 2026/11/30')
  const [catOpen, setCatOpen] = useState(false)
  const catRef = useRef<HTMLDivElement>(null)

  // close dropdown on outside click
  useEffect(() => {
    function h(e: MouseEvent) { if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const cols = COL_GROUPS[activeTab].cols

  const filtered = MOCK_ROWS.filter(r => {
    if (searchText) {
      const q = searchText.toLowerCase()
      const field = category === 'OrderNo' ? r.orderNo : category === 'ProNo' ? r.proNo : category === 'ReferenceNo' ? r.referenceNo : `${r.orderNo} ${r.proNo} ${r.referenceNo}`
      if (!field.toLowerCase().includes(q)) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const totalOrders = 68
  const onTimeDelivery = '94.12%'
  const shippedQty = '135.28'

  function cellVal(row: WholesaleRow, col: string): string {
    const map: Record<string, string> = {
      Facility: row.facility, OrderNo: row.orderNo, ProNo: row.proNo, ReferenceNo: row.referenceNo,
      PONo: row.poNo, AppointmentDate: row.appointmentDate, AppointmentTime: row.appointmentTime,
      ScheduledDate: row.scheduledDate, OrderedDate: row.orderedDate, RequestedDate: row.requestedDate,
      ShippedDate: row.shippedDate, CarrierID: row.carrierId, SCAC: row.scac, Status: row.status,
      LoadNo: row.loadNo, MissAppointment: row.missAppt, 'Equipment Type': row.equipType,
      'SCAC Code': row.scacCode, 'Freight Term': row.freightTerm, 'Retailer Name': row.retailerName,
      'Ship To Address': row.shipToAddress, 'Sold To Name': row.soldToName, 'Sold To Address': row.soldToAddress,
      'Freight Bill To Name': row.freightBillName, 'Order Created By': row.orderCreatedBy,
      ItemID: row.itemId, Description: row.description, SupplierID: row.supplierId,
      OrderedQty: String(row.orderedQty), ShippedQty: String(row.shippedQty), UOM: row.uom,
      ShippedCuFt: String(row.shippedCuFt), Unit: row.unit, CubicFeet: String(row.cubicFeet),
      ShippedCubicFeet: String(row.shippedCubicFeet), OrderedWeight: String(row.orderedWeight),
      Weight: String(row.weight), Pallets: String(row.pallets),
    }
    return map[col] ?? '—'
  }

  return (
    <div className="p-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Wholesale Orders</h1>
        <button
          onClick={() => setShowCharts(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          {showCharts ? <><EyeOff size={14} /> Hide Charts</> : <><Eye size={14} /> Show Charts</>}
        </button>
      </div>

      {/* ── Filters ── */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {/* Date range */}
        <div className="flex items-center gap-1.5 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 bg-white">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          {dateRange}
        </div>
        {/* Customer */}
        <select value={customer} onChange={e => setCustomer(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400 min-w-[160px]">
          {CUSTOMERS.map(c => <option key={c}>{c}</option>)}
        </select>
        {/* Facility */}
        <select value={facility} onChange={e => setFacility(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400">
          {FACILITIES.map(f => <option key={f}>{f}</option>)}
        </select>
        {/* Category dropdown */}
        <div className="relative" ref={catRef}>
          <button
            onClick={() => setCatOpen(v => !v)}
            className={`flex items-center gap-2 border rounded-lg px-3 py-2 text-sm bg-white min-w-[150px] justify-between ${catOpen ? 'border-primary-400 ring-1 ring-primary-200' : 'border-gray-300'}`}
          >
            <span className={category ? 'text-gray-800' : 'text-gray-400'}>{category || 'Select Category'}</span>
            <ChevronDown size={13} className="text-gray-400" />
          </button>
          {catOpen && (
            <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-20">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => { setCategory(c); setCatOpen(false) }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-gray-700 first:rounded-t-lg last:rounded-b-lg">
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={searchText} onChange={e => { setSearchText(e.target.value); setPage(1) }}
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-400" />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600">
          <Download size={13} /> Export
        </button>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Total Orders',      value: String(totalOrders), sub: '↑ 8.5% vs last period' },
          { label: 'On-Time Delivery',  value: onTimeDelivery,      sub: '↑ 1.3% vs last period' },
          { label: 'Shipped Qty',       value: shippedQty,          sub: '↑ 6.4K vs last period' },
        ].map(card => (
          <div key={card.label} className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl p-5 text-white">
            <p className="text-xs opacity-80">{card.label}</p>
            <p className="text-3xl font-bold mt-1">{card.value}</p>
            <p className="text-xs opacity-60 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Charts (collapsible) ── */}
      {showCharts && (
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Orders by Carrier — Pie */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Orders by Carrier</p>
            <div className="flex gap-4">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={CARRIER_PIE} cx="50%" cy="50%" innerRadius={45} outerRadius={80}
                    dataKey="value" paddingAngle={1}>
                    {CARRIER_PIE.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <RechartTooltip formatter={(v: number, n: string) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1 overflow-y-auto max-h-[180px] flex-1">
                {CARRIER_PIE.map((c, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[11px] text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.color }} />
                    <span className="truncate">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Facility Performance — Bar */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Facility Performance</p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={FACILITY_BAR} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left"  orientation="left"  tick={{ fontSize: 11 }} label={{ value: 'Order Count', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} label={{ value: 'Shipped Quantity', angle: 90, position: 'insideRight', style: { fontSize: 10 } }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <RechartTooltip />
                <Bar yAxisId="left"  dataKey="orderCount"  name="Order Count"      fill="#a78bfa" />
                <Bar yAxisId="right" dataKey="shippedQty"  name="Shipped Quantity" fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Tab groups ── */}
      <div className="flex gap-0 border-b border-gray-200 mb-0">
        {COL_GROUPS.map((g, i) => (
          <button key={i} onClick={() => setActiveTab(i)}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${
              activeTab === i ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {g.label}
          </button>
        ))}
        <div className="ml-auto pb-2 flex items-center gap-2">
          <span className="text-xs text-gray-400">{filtered.length} rows</span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-gray-200 rounded-b-xl rounded-tr-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {cols.map(h => (
                  <th key={h} className="text-left py-2.5 px-3 text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pageRows.length === 0 ? (
                <tr><td colSpan={cols.length} className="text-center py-14 text-gray-400">No data</td></tr>
              ) : pageRows.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50/60 transition-colors">
                  {cols.map(col => (
                    <td key={col} className="py-2.5 px-3 text-gray-700 whitespace-nowrap max-w-[180px] truncate">
                      {col === 'Status'
                        ? <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700">{cellVal(row, col)}</span>
                        : cellVal(row, col)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-400">Page {page} of {totalPages}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={14} /></button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`px-2.5 py-1 rounded text-xs font-medium ${p === page ? 'bg-primary-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}>
                  {p}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
