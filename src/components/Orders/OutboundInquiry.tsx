import { useState, useRef, useEffect } from 'react'
import {
  Search, Paperclip, Download, Eye, X,
  CheckSquare, Square, FileText, FileImage, File,
  Edit2, XCircle, Tag, Printer, ChevronDown, SlidersHorizontal, MoreHorizontal,
} from 'lucide-react'

// ─── Status tabs ──────────────────────────────────────────────────────────────
const STATUS_TABS = ['All', 'Problem', 'Plan', 'In Progress', 'Staged', 'Loading', 'Shipped', 'Billed', 'Paid', 'Partially Paid', 'Paid Due']

// ─── Outbound list columns (exact order per requirement) ─────────────────────
const OUTBOUND_COLS: { key: string; label: string }[] = [
  { key: 'facility',            label: 'Facility' },
  { key: 'customer',            label: 'Customer' },
  { key: '_orderNo',            label: 'Order #' },
  { key: '_status',             label: 'Status' },
  { key: '_rush',               label: 'Rush' },
  { key: 'orderType',           label: 'Order Type' },
  { key: 'loadNo',              label: 'Load #' },
  { key: 'poNo',                label: 'PO #' },
  { key: 'soNo',                label: 'SO #' },
  { key: 'fulfillmentCost',     label: 'Fulfillment Cost' },
  { key: 'shippingCost',        label: 'Shipping Cost' },
  { key: 'orderNote',           label: 'Order Note' },
  { key: 'customerBol',         label: 'Customer BOL' },
  { key: 'orderBol',            label: 'Order BOL' },
  { key: 'bolNote',             label: 'BOL Note' },
  { key: 'routingStatus',       label: 'Routing Status' },
  { key: 'orderCft',            label: 'Order CFT' },
  { key: 'shippedCft',          label: 'Shipped CFT' },
  { key: 'orderWeight',         label: 'Order Weight' },
  { key: 'shippedWeight',       label: 'Shipped Weight' },
  { key: 'shippingAccountNo',   label: 'Shipping Account No' },
  { key: 'source',              label: 'Source' },
  { key: 'shipNotBefore',       label: 'Ship Not Before' },
  { key: 'shipNotLater',        label: 'Ship Not Later' },
  { key: 'holdAtLocation',      label: 'Hold At Location' },
  { key: 'holdAtCarrier',       label: 'Hold At Carrier' },
  { key: 'consolidationNo',     label: 'Consolidation No' },
  { key: 'refNo',               label: 'Ref.#' },
  { key: 'equipmentType',       label: 'Equipment Type' },
  { key: 'appointmentTime',     label: 'Appointment Time' },
  { key: 'desiredScheduleDate', label: 'Desired Schedule Date' },
  { key: 'deliveryRequestDate', label: 'Delivery Request Date' },
  { key: 'packedTime',          label: 'Packed Time' },
  { key: 'shippedTime',         label: 'Shipped Time' },
  { key: 'carrier',             label: 'Carrier' },
  { key: 'scacCode',            label: 'SCAC Code' },
  { key: 'deliveryService',     label: 'Delivery Service' },
  { key: 'proNo',               label: 'Pro #' },
  { key: 'freightTerm',         label: 'Freight Term' },
  { key: 'retailerName',        label: 'Retailer Name' },
  { key: 'shipToName',          label: 'Ship To Name' },
  { key: 'shipToAddress',       label: 'Ship To Address' },
  { key: 'soldToName',          label: 'Sold To Name' },
  { key: 'soldToAddress',       label: 'Sold To Address' },
  { key: 'freightBillToName',   label: 'Freight Bill To Name' },
  { key: 'labelNotes',          label: 'Label Notes' },
  { key: 'invoiceNo',           label: 'InvoiceNo' },
  { key: 'orderCreatedBy',      label: 'Order Created By' },
  { key: 'orderDynamicProperty',label: 'Order Dynamic Property' },
  { key: 'shippedDate',         label: 'Shippeddate' },
  { key: 'createdDate',         label: 'Created Date' },
  { key: 'createTime',          label: 'Create Time' },
  { key: 'updateTime',          label: 'Update Time' },
  { key: 'shipToCity',          label: 'Ship To City' },
  { key: 'shipToState',         label: 'Ship To State' },
  { key: 'shipToZipCode',       label: 'Ship To Zipcode' },
  { key: 'shipToCountry',       label: 'Ship To Country' },
  { key: 'gateCheckIn',         label: 'Gate Check-In' },
  { key: 'inYardTime',          label: 'In Yard Time' },
  { key: 'gateCheckOut',        label: 'Gate Check-Out' },
  { key: 'loadTime',            label: 'Load Time' },
  { key: 'shipMethod',          label: 'Ship Method' },
  { key: 'equipmentNo',         label: 'Equipment No' },
  { key: '_attachment',         label: 'Attachment' },
  { key: '_action',             label: 'Action' },
]

// ─── Types ────────────────────────────────────────────────────────────────────
interface Attachment {
  id: string; name: string; type: 'pdf' | 'xlsx' | 'jpg' | 'png' | 'doc'
  size: string; uploadedAt: string; uploadedBy: string
}

interface OutboundOrder {
  id: string
  facility: string; customer: string; orderNo: string; status: string; rush: boolean
  orderType: string; loadNo: string; poNo: string; soNo: string
  fulfillmentCost: string; shippingCost: string; orderNote: string; customerBol: string; orderBol: string; bolNote: string
  routingStatus: string; orderCft: string; shippedCft: string; orderWeight: string; shippedWeight: string
  shippingAccountNo: string; source: string; shipNotBefore: string; shipNotLater: string
  holdAtLocation: string; holdAtCarrier: string; consolidationNo: string; refNo: string
  equipmentType: string; appointmentTime: string; desiredScheduleDate: string; deliveryRequestDate: string
  packedTime: string; shippedTime: string; carrier: string; scacCode: string; deliveryService: string
  proNo: string; freightTerm: string; retailerName: string; shipToName: string; shipToAddress: string
  soldToName: string; soldToAddress: string; freightBillToName: string; labelNotes: string
  invoiceNo: string; orderCreatedBy: string; orderDynamicProperty: string; shippedDate: string
  createdDate: string; createTime: string; updateTime: string
  shipToCity: string; shipToState: string; shipToZipCode: string; shipToCountry: string
  gateCheckIn: string; inYardTime: string; gateCheckOut: string; loadTime: string
  shipMethod: string; equipmentNo: string
  attachments: Attachment[]
  items: { itemId: string; shortDesc: string; desc: string; lotNo: string; expirationDate: string; grade: string; supplier: string; title: string; orderQty: number; committedQty: number; shippedQty: string; uom: string; shippedWeight: number; palletQty: string; trackingNo: string; returnLabel: string; buyerItemId: string; unitPrice: string; unitPriceCurrency: string; unitsPerPallet: string; lanUpc: string; orderItemLineDynProp: string; shipToState: string; shipToCountry: string; billingGrade: string }[]
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const SAMPLE_ATTACHMENTS: Attachment[] = [
  { id:'a1', name:'BOL_OB-20260701.pdf',          type:'pdf',  size:'245 KB', uploadedAt:'2026-07-01 09:15', uploadedBy:'System' },
  { id:'a2', name:'PackingList_OB-20260701.pdf',   type:'pdf',  size:'132 KB', uploadedAt:'2026-07-01 09:16', uploadedBy:'System' },
  { id:'a3', name:'ShipLabel_OB-20260701.pdf',     type:'pdf',  size:'88 KB',  uploadedAt:'2026-07-01 10:30', uploadedBy:'carrier@ups.com' },
  { id:'a4', name:'POD_OB-20260701.jpg',           type:'jpg',  size:'1.2 MB', uploadedAt:'2026-07-05 14:22', uploadedBy:'driver@ups.com' },
]

const ORDERS: OutboundOrder[] = [
  {
    id:'1', facility:'Long Beach DC', customer:'loyal', orderNo:'OB-20260701', status:'Shipped', rush:false,
    orderType:'LTL', loadNo:'LOAD-8801', poNo:'PO-55123', soNo:'SOI-001',
    fulfillmentCost:'$124.50', shippingCost:'$87.00', orderNote:'', customerBol:'', orderBol:'BOL-7701001', bolNote:'',
    routingStatus:'', orderCft:'48.5', shippedCft:'48.5', orderWeight:'320', shippedWeight:'320',
    shippingAccountNo:'UPS-88001', source:'EDI', shipNotBefore:'2026-07-30 23:00', shipNotLater:'',
    holdAtLocation:'No', holdAtCarrier:'No', consolidationNo:'', refNo:'REF-20260701',
    equipmentType:'53\' Dry Van', appointmentTime:'2025-07-30 10:00', desiredScheduleDate:'2025-07-30 00:00',
    deliveryRequestDate:'2025-07-30 23:00', packedTime:'', shippedTime:'2025-07-20 09:02:33',
    carrier:'UPS Freight', scacCode:'UPGF', deliveryService:'Standard LTL', proNo:'19090466',
    freightTerm:'PREPAID', retailerName:'NATURAL AIR INC.', shipToName:'NATURAL AIR INC.',
    shipToAddress:'1734 Floradale Ave, Riverside, CA', soldToName:'loyal', soldToAddress:'1522 Kurtz Ave, Los Angeles, CA',
    freightBillToName:'loyal', labelNotes:'', invoiceNo:'INV-20260701', orderCreatedBy:'loyal',
    orderDynamicProperty:'{ "priority": "standard" }', shippedDate:'2025-07-20', createdDate:'2025-07-20',
    createTime:'2025-07-20 09:02:33', updateTime:'2025-07-20 09:02:33',
    shipToCity:'Riverside', shipToState:'CA', shipToZipCode:'92500', shipToCountry:'US',
    gateCheckIn:'2025-07-20 07:30', inYardTime:'2025-07-20 08:00', gateCheckOut:'2025-07-20 09:45', loadTime:'2025-07-20 09:00',
    shipMethod:'LTL', equipmentNo:'TRL-001',
    attachments: SAMPLE_ATTACHMENTS,
    items:[{ itemId:'5055718', shortDesc:'TEST', desc:'TEST', lotNo:'—', expirationDate:'—', grade:'—', supplier:'—', title:'TCL NORTH AMERICA', orderQty:1, committedQty:1, shippedQty:'—', uom:'EA', shippedWeight:8, palletQty:'—', trackingNo:'1Z88V7190347414924', returnLabel:'—', buyerItemId:'5055718', unitPrice:'$45.00', unitPriceCurrency:'USD', unitsPerPallet:'24', lanUpc:'0311569164784', orderItemLineDynProp:'{"dynTotPropertyValue01":null}', shipToState:'CA', shipToCountry:'US', billingGrade:'A' }],
  },
  {
    id:'2', facility:'Savannah DC', customer:'ADOORN LLC', orderNo:'OB-20260702', status:'In Progress', rush:true,
    orderType:'LTL', loadNo:'LOAD-8802', poNo:'PO-55124', soNo:'SOI-002',
    fulfillmentCost:'$210.00', shippingCost:'$145.75', orderNote:'Fragile', customerBol:'', orderBol:'BOL-7701002', bolNote:'',
    routingStatus:'', orderCft:'72.0', shippedCft:'', orderWeight:'480', shippedWeight:'',
    shippingAccountNo:'FEDEX-44002', source:'Manual', shipNotBefore:'2025-08-04 00:00', shipNotLater:'',
    holdAtLocation:'No', holdAtCarrier:'No', consolidationNo:'', refNo:'REF-20260702',
    equipmentType:'48\' Flatbed', appointmentTime:'2025-08-04 09:00', desiredScheduleDate:'2025-08-04 00:00',
    deliveryRequestDate:'2025-08-04 23:00', packedTime:'', shippedTime:'',
    carrier:'FedEx Freight', scacCode:'FXFE', deliveryService:'Economy LTL', proNo:'19084022',
    freightTerm:'PREPAID', retailerName:'ADOORN RETAIL', shipToName:'ADOORN LLC',
    shipToAddress:'2531 Olympic Blvd, Los Angeles, CA', soldToName:'ADOORN LLC', soldToAddress:'2531 Olympic Blvd, Los Angeles, CA',
    freightBillToName:'ADOORN LLC', labelNotes:'', invoiceNo:'', orderCreatedBy:'ELI Mr',
    orderDynamicProperty:'{ "fragile": true }', shippedDate:'', createdDate:'2025-03-04',
    createTime:'2025-03-24 12:33:19', updateTime:'2025-03-24 12:33:19',
    shipToCity:'Los Angeles', shipToState:'CA', shipToZipCode:'90008-2517', shipToCountry:'US',
    gateCheckIn:'2025-03-24 11:00', inYardTime:'2025-03-24 11:30', gateCheckOut:'', loadTime:'',
    shipMethod:'LTL', equipmentNo:'TRL-165152101',
    attachments: SAMPLE_ATTACHMENTS.slice(0,2),
    items:[{ itemId:'ADO-HOME-01', shortDesc:'Wall Art', desc:'Modern Wall Art Set 3-Piece', lotNo:'—', expirationDate:'—', grade:'A', supplier:'ADOORN MFG', title:'ADOORN LLC', orderQty:24, committedQty:24, shippedQty:'—', uom:'SET', shippedWeight:0, palletQty:'2', trackingNo:'—', returnLabel:'—', buyerItemId:'ADO-HOME-01', unitPrice:'$89.00', unitPriceCurrency:'USD', unitsPerPallet:'12', lanUpc:'0712345678901', orderItemLineDynProp:'{}', shipToState:'CA', shipToCountry:'US', billingGrade:'A' }],
  },
  {
    id:'3', facility:'Long Beach DC', customer:'VITA COCO', orderNo:'OB-20260703', status:'Staged', rush:false,
    orderType:'TL', loadNo:'LOAD-8803', poNo:'PO-55125', soNo:'',
    fulfillmentCost:'$98.00', shippingCost:'$320.00', orderNote:'', customerBol:'', orderBol:'BOL-7701003', bolNote:'',
    routingStatus:'', orderCft:'320.0', shippedCft:'', orderWeight:'4800', shippedWeight:'',
    shippingAccountNo:'UPS-88003', source:'EDI', shipNotBefore:'2025-08-01 00:00', shipNotLater:'',
    holdAtLocation:'No', holdAtCarrier:'No', consolidationNo:'CONS-001', refNo:'REF-20260703',
    equipmentType:'53\' Reefer', appointmentTime:'2025-08-01 08:00', desiredScheduleDate:'2025-08-01 00:00',
    deliveryRequestDate:'2025-08-01 23:00', packedTime:'2025-03-24 10:00', shippedTime:'',
    carrier:'Old Dominion', scacCode:'ODFL', deliveryService:'TL Direct', proNo:'19080814',
    freightTerm:'PREPAID', retailerName:'VITA COCO RETAIL', shipToName:'VITA COCO',
    shipToAddress:'7418 Firewood Ave, Los Angeles, CA', soldToName:'VITA COCO', soldToAddress:'7418 Firewood Ave, Los Angeles, CA',
    freightBillToName:'VITA COCO', labelNotes:'Temperature controlled', invoiceNo:'', orderCreatedBy:'FTI Mr',
    orderDynamicProperty:'{ "temperatureControlled": true }', shippedDate:'', createdDate:'2025-03-24',
    createTime:'2025-03-24 12:31:20', updateTime:'2025-03-24 12:31:19',
    shipToCity:'Los Angeles', shipToState:'CA', shipToZipCode:'90008-7501', shipToCountry:'US',
    gateCheckIn:'2025-03-24 08:00', inYardTime:'2025-03-24 08:30', gateCheckOut:'', loadTime:'',
    shipMethod:'TL', equipmentNo:'',
    attachments: SAMPLE_ATTACHMENTS.slice(0,2),
    items:[{ itemId:'VC-CW-1L', shortDesc:'Coconut Water', desc:'Pure Coconut Water 1L x12', lotNo:'LOT2025080', expirationDate:'2026-08-01', grade:'A', supplier:'VITA MFG', title:'VITA COCO', orderQty:400, committedQty:400, shippedQty:'—', uom:'CASE', shippedWeight:0, palletQty:'20', trackingNo:'—', returnLabel:'—', buyerItemId:'VC-CW-1L', unitPrice:'$12.50', unitPriceCurrency:'USD', unitsPerPallet:'20', lanUpc:'0898999001234', orderItemLineDynProp:'{}', shipToState:'CA', shipToCountry:'US', billingGrade:'A' }],
  },
  {
    id:'4', facility:'Savannah DC', customer:'THE ONLY BEAN LLC', orderNo:'OB-20260704', status:'Shipped', rush:false,
    orderType:'LTL', loadNo:'LOAD-8804', poNo:'PO-55126', soNo:'SOI-004',
    fulfillmentCost:'$155.25', shippingCost:'$92.40', orderNote:'', customerBol:'', orderBol:'BOL-7701004', bolNote:'Retail ready',
    routingStatus:'', orderCft:'24.0', shippedCft:'24.0', orderWeight:'160', shippedWeight:'160',
    shippingAccountNo:'UPS-88004', source:'API', shipNotBefore:'2025-03-14 00:00', shipNotLater:'',
    holdAtLocation:'No', holdAtCarrier:'No', consolidationNo:'', refNo:'REF-20260704',
    equipmentType:'28\' Pup', appointmentTime:'2025-03-14 10:00', desiredScheduleDate:'2025-03-14 00:00',
    deliveryRequestDate:'2025-03-14 23:00', packedTime:'2025-03-11 06:30', shippedTime:'2025-03-11 09:20',
    carrier:'XPO Logistics', scacCode:'XPOL', deliveryService:'Standard LTL', proNo:'19077500',
    freightTerm:'PREPAID', retailerName:'WHOLE FOODS MARKET', shipToName:'THE ONLY BEAN LLC',
    shipToAddress:'5280 Temecula Valley Rd, Temecula, CA', soldToName:'THE ONLY BEAN LLC', soldToAddress:'5280 Temecula Valley Rd, Temecula, CA',
    freightBillToName:'THE ONLY BEAN LLC', labelNotes:'', invoiceNo:'INV-20260704', orderCreatedBy:'wise',
    orderDynamicProperty:'{ "retailReady": true }', shippedDate:'2025-03-14', createdDate:'2025-03-14',
    createTime:'2025-03-11 07:13:08', updateTime:'2025-05-23 15:14:07',
    shipToCity:'Temecula', shipToState:'CA', shipToZipCode:'92592', shipToCountry:'US',
    gateCheckIn:'2025-03-11 06:50', inYardTime:'2025-03-11 07:15', gateCheckOut:'2025-03-11 09:20', loadTime:'2025-03-11 09:00',
    shipMethod:'LTL', equipmentNo:'',
    attachments: SAMPLE_ATTACHMENTS,
    items:[{ itemId:'TOB-ESP-01', shortDesc:'Espresso Pods', desc:'Only Bean Espresso Pods 100ct', lotNo:'LOT2025030', expirationDate:'2026-03-01', grade:'A', supplier:'BEAN CORP', title:'THE ONLY BEAN', orderQty:200, committedQty:200, shippedQty:'200', uom:'BOX', shippedWeight:160, palletQty:'10', trackingNo:'773249872610', returnLabel:'—', buyerItemId:'TOB-ESP-01', unitPrice:'$18.99', unitPriceCurrency:'USD', unitsPerPallet:'20', lanUpc:'0784524123456', orderItemLineDynProp:'{}', shipToState:'CA', shipToCountry:'US', billingGrade:'A' }],
  },
]

// ─── Fulfillment Charge Line Items ───────────────────────────────────────────
const OB_CHARGE_LINE_ITEMS = [
  { chargeLineId:'CLN-0001', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly',                 uom:'Large Bin', priceOrMarkup:'$4.000',  qty:2,    amount:'$8.00'      },
  { chargeLineId:'CLN-0002', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;REGULAR PALLET',  uom:'Pallet',    priceOrMarkup:'$9.000',  qty:2477, amount:'$22,293.00' },
  { chargeLineId:'CLN-0003', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;OVERSIZED PALLET', uom:'Pallet',    priceOrMarkup:'$11.700', qty:9,    amount:'$105.30'    },
  { chargeLineId:'CLN-0004', invoiceNo:'—',            invoiceType:'Storage',     invoiceStatus:'Pending',  itemName:'Recurring Storage', description:'Rate by Capacity Type - Monthly;REGULAR PALLET',  uom:'Rack',      priceOrMarkup:'$9.000',  qty:359,  amount:'$3,231.00'  },
  { chargeLineId:'CLN-0005', invoiceNo:'INV-20260701', invoiceType:'Fulfillment', invoiceStatus:'Invoiced', itemName:'Pick & Pack',        description:'Standard Pick & Pack Fee Per Unit',               uom:'EA',        priceOrMarkup:'$0.450',  qty:1,    amount:'$0.45'      },
]

// ─── Shipping Charge Line Items ───────────────────────────────────────────────
const OB_SHIPPING_CHARGE_ITEMS = [
  { chargeLineId:'SHC-0001', invoiceNo:'INV-20260701', trackingNo:'1Z88V7190347414924', carrier:'UPS Freight',    invoiceType:'Transport', invoiceStatus:'Invoiced', itemName:'Base Freight',         description:'Small parcel base shipping rate - UPS Ground',                uom:'Shipment', priceOrMarkup:'$87.000', qty:1, amount:'$87.00' },
  { chargeLineId:'SHC-0002', invoiceNo:'—',            trackingNo:'1Z88V7190347414924', carrier:'UPS Freight',    invoiceType:'Transport', invoiceStatus:'Pending',  itemName:'Fuel Surcharge',       description:'Small parcel fuel surcharge - UPS Ground',                    uom:'Shipment', priceOrMarkup:'$14.350', qty:1, amount:'$14.35' },
  { chargeLineId:'SHC-0003', invoiceNo:'—',            trackingNo:'—',                  carrier:'UPS Freight',    invoiceType:'Transport', invoiceStatus:'Pending',  itemName:'Liftgate Delivery',    description:'Small parcel residential delivery - liftgate required',       uom:'Shipment', priceOrMarkup:'$55.000', qty:1, amount:'$55.00' },
  { chargeLineId:'SHC-0004', invoiceNo:'—',            trackingNo:'—',                  carrier:'—',              invoiceType:'Transport', invoiceStatus:'Pending',  itemName:'Residential Delivery', description:'Small parcel residential delivery surcharge',                 uom:'Shipment', priceOrMarkup:'$22.500', qty:1, amount:'$22.50' },
  { chargeLineId:'SHC-0005', invoiceNo:'INV-20260704', trackingNo:'773249872610',        carrier:'FedEx Freight',  invoiceType:'Transport', invoiceStatus:'Invoiced', itemName:'Insurance',            description:'Small parcel declared value insurance - FedEx',               uom:'Shipment', priceOrMarkup:'$8.650',  qty:1, amount:'$8.65'  },
]

const STATUS_CLS: Record<string, string> = {
  Invoiced:'bg-emerald-100 text-emerald-700', Pending:'bg-amber-100 text-amber-700',
  Draft:'bg-gray-100 text-gray-500', Cancelled:'bg-red-100 text-red-600',
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    'Shipped':'bg-blue-500 text-white', 'In Progress':'bg-orange-400 text-white',
    'Staged':'bg-yellow-400 text-white', 'Picked':'bg-teal-500 text-white',
    'Planned':'bg-indigo-400 text-white', 'Commit Blocked':'bg-gray-500 text-white',
    'Paid':'bg-green-500 text-white', 'Billed':'bg-teal-500 text-white',
    'Problem':'bg-red-500 text-white', 'Plan':'bg-gray-400 text-white',
    'Loading':'bg-orange-500 text-white', 'Partially Paid':'bg-cyan-400 text-white',
    'Paid Due':'bg-rose-500 text-white', 'Committed':'bg-violet-500 text-white',
  }
  return <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${cls[status] ?? 'bg-gray-100 text-gray-500'}`}>{status}</span>
}

// ─── Attachment icon ──────────────────────────────────────────────────────────
function AttachIcon({ type }: { type: string }) {
  if (type === 'pdf')  return <FileText  size={13} className="text-red-400 shrink-0" />
  if (type === 'jpg' || type === 'png') return <FileImage size={13} className="text-blue-400 shrink-0" />
  if (type === 'xlsx') return <File      size={13} className="text-green-500 shrink-0" />
  return <File size={13} className="text-gray-400 shrink-0" />
}

// ─── Attachment Modal ─────────────────────────────────────────────────────────
function AttachmentModal({ order, onClose }: { order: OutboundOrder; onClose: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const toggle = (id: string) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  const toggleAll = () => setSelected(selected.size === order.attachments.length ? new Set() : new Set(order.attachments.map(a => a.id)))
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-center pt-16 px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Attachments</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Order: <span className="font-medium">{order.orderNo}</span> · {order.attachments.length} files</p>
          </div>
          <button onClick={onClose}><X size={16} className="text-gray-400" /></button>
        </div>
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <button onClick={toggleAll} className="flex items-center gap-1.5 text-xs text-gray-500">
            {selected.size === order.attachments.length ? <CheckSquare size={14} className="text-primary-600" /> : <Square size={14} />}
            {selected.size === order.attachments.length ? 'Deselect all' : 'Select all'}
          </button>
          {selected.size > 0 && (
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg">
              <Download size={12} /> Download {selected.size} file{selected.size > 1 ? 's' : ''}
            </button>
          )}
        </div>
        <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
          {order.attachments.map(att => (
            <div key={att.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
              <button onClick={() => toggle(att.id)} className="shrink-0">
                {selected.has(att.id) ? <CheckSquare size={15} className="text-primary-600" /> : <Square size={15} className="text-gray-300" />}
              </button>
              <AttachIcon type={att.type} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{att.name}</p>
                <p className="text-[10px] text-gray-400">{att.size} · {att.uploadedAt} · {att.uploadedBy}</p>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye size={13} /></button>
                <button className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Download size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Print Labels Modal ───────────────────────────────────────────────────────
function PrintLabelsModal({ order, onClose }: { order: OutboundOrder; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'case' | 'pallet'>('case')
  const caseLabels = [{ id:'C001', ucc:'00 1 234567 000001 0', sku:'SKU-10032', qty:'24 EA', desc:'ORGANIC ENERGY BAR 12PK' }]
  const palletLabels = [{ id:'P001', sscc:'00 1 234567 100001 3', palletNo:'PLT-001', cases:'48', totalQty:'1152 EA', loadNo: order.loadNo }]
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center"><Printer size={17} className="text-primary-600" /></div>
            <div>
              <h3 className="text-sm font-bold">Print UCC / SSCC Labels</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Order <span className="font-semibold">{order.orderNo}</span> · {order.customer}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
        </div>
        <div className="flex border-b border-gray-100 px-6">
          {(['case','pallet'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${activeTab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'}`}>
              <Tag size={14} /> {t === 'case' ? 'Case UCC Labels' : 'Pallet SSCC Labels'}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${activeTab === t ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>
                {t === 'case' ? caseLabels.length : palletLabels.length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {(activeTab === 'case' ? caseLabels : palletLabels).map((lbl, idx) => (
            <div key={lbl.id} className="border border-gray-200 rounded-xl overflow-hidden mb-3">
              <div className="bg-white px-5 py-4 flex items-start gap-4">
                <div className="w-32 h-20 bg-gray-50 border border-gray-200 rounded-lg flex flex-col items-center justify-center shrink-0 gap-1">
                  <div className="flex gap-px items-end h-10">{Array.from({length:24}).map((_,i)=><div key={i} className="bg-gray-800 rounded-sm" style={{width:i%3===0?3:2,height:`${60+(i%4)*10}%`}}/>)}</div>
                  <p className="text-[8px] text-gray-500 font-mono">{activeTab === 'case' ? 'UCC-128' : 'SSCC-18'}</p>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-900 mb-1 font-mono">{activeTab === 'case' ? (lbl as typeof caseLabels[0]).ucc : (lbl as typeof palletLabels[0]).sscc}</p>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-[10px]">
                    {activeTab === 'case' ? <>
                      <div><span className="text-gray-400">SKU</span><p className="font-semibold">{(lbl as typeof caseLabels[0]).sku}</p></div>
                      <div><span className="text-gray-400">QTY</span><p className="font-semibold">{(lbl as typeof caseLabels[0]).qty}</p></div>
                    </> : <>
                      <div><span className="text-gray-400">Pallet No</span><p className="font-semibold">{(lbl as typeof palletLabels[0]).palletNo}</p></div>
                      <div><span className="text-gray-400">Cases</span><p className="font-semibold">{(lbl as typeof palletLabels[0]).cases}</p></div>
                    </>}
                    <div><span className="text-gray-400">Order</span><p className="font-semibold">{order.orderNo}</p></div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-2.5 flex items-center justify-between border-t border-gray-100">
                <span className="text-[10px] text-gray-400">PDF · ~85 KB</span>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-white"><Eye size={11} /> Preview</button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-primary-600 rounded-lg hover:bg-primary-700"><Download size={11} /> Download</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <p className="text-xs text-gray-400">{activeTab === 'case' ? `${caseLabels.length} Case UCC` : `${palletLabels.length} Pallet SSCC`} labels ready</p>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
            <button className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-medium">
              <Download size={14} /> Download All
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Action Dropdown ──────────────────────────────────────────────────────────
function ActionDropdown({ order, onAttachment, onPrintLabels }: { order: OutboundOrder; onAttachment: () => void; onPrintLabels: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 whitespace-nowrap">
        Actions <ChevronDown size={11} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-lg min-w-[160px] py-1">
          <button onClick={() => { setOpen(false); onAttachment() }} className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"><Paperclip size={13} /> Add Attachment</button>
          <button onClick={() => { setOpen(false); onPrintLabels() }} className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-primary-600 hover:bg-primary-50"><Tag size={13} /> Print UCC/SSCC Labels</button>
          <button onClick={() => setOpen(false)} className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"><Edit2 size={13} /> Edit</button>
          <button onClick={() => setOpen(false)} className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-600 hover:bg-red-50"><XCircle size={13} /> Cancel</button>
        </div>
      )}
    </div>
  )
}

// ─── Item Level Details Modal ─────────────────────────────────────────────────
const ITEM_LEVEL_MOCK = {
  itemId:'5055718', shortDesc:'TEST', desc:'TEST', lotNo:'—', expirationDate:'—', grade:'—', supplier:'—',
  title:'TCL NORTH AMERICA', orderQty:1, committedQty:1, shippedQty:'—', uom:'EA', shippedWeight:8,
  palletQty:'—', trackingNo:'—', returnLabel:'—', buyerItemId:'5055718', unitPrice:'—', unitPriceCurrency:'—',
  unitsPerPallet:'—', lanUpc:'0311569164784', orderItemLineDynProp:'{"dynTotPropertyValue01":null}',
  shipToState:'NJ', shipToCountry:'US', billingGrade:'—',
}

function ItemLevelDetailsModal({ order, onClose }: { order: OutboundOrder; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'item_lines' | 'fulfillment_charges' | 'shipping_charges'>('item_lines')

  const item = order.items[0] ?? ITEM_LEVEL_MOCK
  const cols1 = ['Item Id','Short Description','Description','Lot #','Expiration Date','Grade','Supplier','Title','Order Qty','Committed Qty','Shipped Qty','UOM','Shipped Weight','Order Total CFT','Order Weight']
  const cols2 = ['Shipped Weight','Pallet Qty','Tracking No','Return Label','Buyer Item Id','Unit Price','Unit Price Currency','Units Per Pallet','LAN/UPC','Order Itemline Dynamic Property']
  const cols3 = ['Ship To State','Ship To Country','Billing Grade']

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">Item Level Details - Order: {order.orderNo}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
        </div>

        {/* Sub header */}
        <div className="px-6 py-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-primary-700 underline">Item Level Details</p>
          <p className="text-[11px] text-primary-500 mt-0.5">
            Order: <span className="text-primary-600">{order.orderNo}</span> - Customer: {order.customer} ({order.facility})
          </p>
        </div>

        {/* Tab bar */}
        <div className="flex items-end border-b border-gray-200 px-6 bg-white">
          {([
            { key: 'item_lines',           label: 'Item Lines' },
            { key: 'fulfillment_charges',  label: 'Fulfillment Charges' },
            { key: 'shipping_charges',     label: 'Shipping Charges' },
          ] as { key: 'item_lines' | 'fulfillment_charges' | 'shipping_charges'; label: string }[]).map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors -mb-px ${
                activeTab === t.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>{t.label}</button>
          ))}
          {activeTab === 'item_lines' && (
            <div className="ml-auto pb-2 flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-medium">
                <Printer size={12} /> Print Packing Slip
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-medium">
                <Printer size={12} /> Print Generic Packing List
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {activeTab === 'item_lines' && (
            <div className="px-5 py-4 overflow-x-auto">
              <table className="text-xs border-collapse min-w-max">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {[...cols1, ...cols2, ...cols3].map(h => (
                      <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-500 whitespace-nowrap border-r border-gray-100 last:border-0 text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium text-gray-800 border-r border-gray-100">{item.itemId}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-600 border-r border-gray-100">{item.shortDesc}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-600 border-r border-gray-100">{item.desc}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.lotNo}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.expirationDate}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.grade}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.supplier}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.title}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.orderQty}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.committedQty}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.shippedQty}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.uom}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.shippedWeight}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">—</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">—</td>
                    {/* cols2 */}
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.shippedWeight}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.palletQty}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.trackingNo}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.returnLabel}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.buyerItemId}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.unitPrice}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.unitPriceCurrency}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 border-r border-gray-100">{item.unitsPerPallet}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.lanUpc}</td>
                    <td className="py-2.5 px-3 max-w-[160px] truncate text-gray-500 border-r border-gray-100" title={item.orderItemLineDynProp}>{item.orderItemLineDynProp}</td>
                    {/* cols3 */}
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.shipToState}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-700 border-r border-gray-100">{item.shipToCountry}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-gray-500">{item.billingGrade}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {(activeTab === 'fulfillment_charges' || activeTab === 'shipping_charges') && (
            <div className="px-5 py-4">
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {(activeTab === 'shipping_charges'
                        ? ['Charge Line Id','Invoice #','Invoice Type','Invoice Status','Tracking #','Carrier','Item Name','Description','UOM','Unit Price','Qty','Amount']
                        : ['Charge Line Id','Invoice #','Invoice Type','Invoice Status','Item Name','Description','UOM','Unit Price','Qty','Amount']
                      ).map(h => (
                        <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-500 text-[10px] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {activeTab === 'fulfillment_charges'
                      ? OB_CHARGE_LINE_ITEMS.map((r, i) => (
                          <tr key={i} className="hover:bg-gray-50/60">
                            <td className="py-2.5 px-3 font-mono text-gray-700">{r.chargeLineId}</td>
                            <td className="py-2.5 px-3 text-gray-500">{r.invoiceNo}</td>
                            <td className="py-2.5 px-3 text-gray-600">{r.invoiceType}</td>
                            <td className="py-2.5 px-3">
                              <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${STATUS_CLS[r.invoiceStatus] ?? 'bg-gray-100 text-gray-500'}`}>{r.invoiceStatus}</span>
                            </td>
                            <td className="py-2.5 px-3 font-medium text-gray-800">{r.itemName}</td>
                            <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap" title={r.description}>{r.description}</td>
                            <td className="py-2.5 px-3 text-gray-600">{r.uom}</td>
                            <td className="py-2.5 px-3 font-medium text-gray-700">{r.priceOrMarkup}</td>
                            <td className="py-2.5 px-3 text-gray-700">{r.qty.toLocaleString()}</td>
                            <td className="py-2.5 px-3 font-semibold text-gray-800">{r.amount}</td>
                          </tr>
                        ))
                      : OB_SHIPPING_CHARGE_ITEMS.map((r, i) => (
                          <tr key={i} className="hover:bg-gray-50/60">
                            <td className="py-2.5 px-3 font-mono text-gray-700">{r.chargeLineId}</td>
                            <td className="py-2.5 px-3 text-gray-500">{r.invoiceNo}</td>
                            <td className="py-2.5 px-3 text-gray-600">{r.invoiceType}</td>
                            <td className="py-2.5 px-3">
                              <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${STATUS_CLS[r.invoiceStatus] ?? 'bg-gray-100 text-gray-500'}`}>{r.invoiceStatus}</span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-gray-600 text-[11px]">{r.trackingNo}</td>
                            <td className="py-2.5 px-3 text-gray-600">{r.carrier}</td>
                            <td className="py-2.5 px-3 font-medium text-gray-800">{r.itemName}</td>
                            <td className="py-2.5 px-3 text-gray-600 whitespace-nowrap" title={r.description}>{r.description}</td>
                            <td className="py-2.5 px-3 text-gray-600">{r.uom}</td>
                            <td className="py-2.5 px-3 font-medium text-gray-700">{r.priceOrMarkup}</td>
                            <td className="py-2.5 px-3 text-gray-700">{r.qty.toLocaleString()}</td>
                            <td className="py-2.5 px-3 font-semibold text-gray-800">{r.amount}</td>
                          </tr>
                        ))
                    }
                  </tbody>
                </table>
                <div className="px-4 py-2 border-t border-gray-100 text-[10px] text-gray-400">
                  {(activeTab === 'fulfillment_charges' ? OB_CHARGE_LINE_ITEMS : OB_SHIPPING_CHARGE_ITEMS).length} items per page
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
export default function OutboundInquiry() {
  const [activeTab, setActiveTab]           = useState('All')
  const [attachOrder, setAttachOrder]       = useState<OutboundOrder | null>(null)
  const [printOrder, setPrintOrder]         = useState<OutboundOrder | null>(null)
  const [itemDetailOrder, setItemDetailOrder] = useState<OutboundOrder | null>(null)

  const filtered = activeTab === 'All' ? ORDERS : ORDERS.filter(o => o.status === activeTab)

  function cellVal(row: OutboundOrder, key: string): string {
    const m: Record<string, string> = {
      facility: row.facility, customer: row.customer, orderNo: row.orderNo,
      status: '', rush: '', orderType: row.orderType, loadNo: row.loadNo, poNo: row.poNo, soNo: row.soNo || '—',
      fulfillmentCost: row.fulfillmentCost || '—', shippingCost: row.shippingCost || '—', orderNote: row.orderNote || '—',
      customerBol: row.customerBol || '—', orderBol: row.orderBol || '—', bolNote: row.bolNote || '—',
      routingStatus: row.routingStatus || '—', orderCft: row.orderCft || '—', shippedCft: row.shippedCft || '—',
      orderWeight: row.orderWeight || '—', shippedWeight: row.shippedWeight || '—',
      shippingAccountNo: row.shippingAccountNo || '—', source: row.source || '—',
      shipNotBefore: row.shipNotBefore || '—', shipNotLater: row.shipNotLater || '—',
      holdAtLocation: row.holdAtLocation || 'No', holdAtCarrier: row.holdAtCarrier || 'No',
      consolidationNo: row.consolidationNo || '—', refNo: row.refNo || '—',
      equipmentType: row.equipmentType || '—', appointmentTime: row.appointmentTime || '—',
      desiredScheduleDate: row.desiredScheduleDate || '—', deliveryRequestDate: row.deliveryRequestDate || '—',
      packedTime: row.packedTime || '—', shippedTime: row.shippedTime || '—',
      carrier: row.carrier || '—', scacCode: row.scacCode || '—', deliveryService: row.deliveryService || '—',
      proNo: row.proNo || '—', freightTerm: row.freightTerm || '—', retailerName: row.retailerName || '—',
      shipToName: row.shipToName || '—', shipToAddress: row.shipToAddress || '—',
      soldToName: row.soldToName || '—', soldToAddress: row.soldToAddress || '—',
      freightBillToName: row.freightBillToName || '—', labelNotes: row.labelNotes || '—',
      invoiceNo: row.invoiceNo || '—', orderCreatedBy: row.orderCreatedBy || '—',
      orderDynamicProperty: row.orderDynamicProperty || '—', shippedDate: row.shippedDate || '—',
      createdDate: row.createdDate || '—', createTime: row.createTime || '—', updateTime: row.updateTime || '—',
      shipToCity: row.shipToCity || '—', shipToState: row.shipToState || '—',
      shipToZipCode: row.shipToZipCode || '—', shipToCountry: row.shipToCountry || '—',
      gateCheckIn: row.gateCheckIn || '—', inYardTime: row.inYardTime || '—',
      gateCheckOut: row.gateCheckOut || '—', loadTime: row.loadTime || '—',
      shipMethod: row.shipMethod || '—', equipmentNo: row.equipmentNo || '—',
    }
    return m[key] ?? '—'
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Outbound Inquiry</h1>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-4 gap-3">
          {['Created Date Range','Appointment Date Range','MAFI Date Range','Shipped Date Range'].map(l => (
            <div key={l}>
              <label className="block text-xs font-medium text-gray-500 mb-1">{l}</label>
              <input type="text" placeholder="Select date range" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400" />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Search By</label>
            <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400">
              <option>Order/PRO/Ref/Load/SN/Tracking No/SO#/Trailer number/BOL/MBOL</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Item Keyword</label>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Item ID / UPC Code / AKA" className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Customer<span className="text-red-400 ml-0.5">*</span></label>
            <input type="text" placeholder="ADOORN LLC-ADOLLO0001" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Facility</label>
            <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400">
              <option>Valley View</option>
            </select>
          </div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Title</label><input type="text" placeholder="Input to search" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400" /></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Order Status</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Load Status</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Int'l Shipment</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Order Type</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Ship Method</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Billing Grade</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Retailer</label><select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400"><option>All</option></select></div>
        </div>
        <div className="flex justify-end mt-3 gap-2">
          <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"><Download size={13} /> Download PDF</button>
          <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Export <ChevronDown size={13} /></button>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"><Search size={13} /> Search</button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-0.5 mb-4 border-b border-gray-200 overflow-x-auto">
        {STATUS_TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap transition-colors -mb-px ${
              activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>{tab}</button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-3">
        <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded-lg hover:bg-gray-50 bg-white">
          <SlidersHorizontal size={12} /> Default Layout
          <ChevronDown size={11} className="text-gray-400 ml-0.5" />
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
                <th className="py-2.5 px-3 w-8 sticky left-0 bg-gray-50 z-10">
                  <input type="checkbox" className="rounded border-gray-300" />
                </th>
                <th className="py-2.5 px-2 w-6 sticky left-8 bg-gray-50 z-10" />
                {OUTBOUND_COLS.map(col => (
                  <th key={col.key} className="text-left py-2.5 px-3 font-semibold text-gray-500 tracking-wider whitespace-nowrap text-[10px]">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={OUTBOUND_COLS.length + 2} className="text-center py-14 text-gray-400">No data</td></tr>
              ) : filtered.map(row => (
                <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-2.5 px-3 sticky left-0 bg-white z-10">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600" />
                  </td>
                  <td className="py-2.5 px-2 sticky left-8 bg-white z-10">
                    <button onClick={() => setItemDetailOrder(row)} className="text-gray-400 hover:text-primary-600 transition-colors" title="View Item Level Details">
                      <ChevronDown size={14} className="-rotate-90" />
                    </button>
                  </td>
                  {OUTBOUND_COLS.map(col => {
                    if (col.key === '_orderNo') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                        <span className="text-primary-600 font-medium cursor-pointer hover:underline">{row.orderNo}</span>
                      </td>
                    )
                    if (col.key === '_status') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap"><StatusBadge status={row.status} /></td>
                    )
                    if (col.key === '_rush') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap text-gray-500">
                        {row.rush ? <span className="text-[10px] bg-red-100 text-red-600 font-semibold px-1.5 py-0.5 rounded">RUSH</span> : 'No'}
                      </td>
                    )
                    if (col.key === 'loadNo') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                        <span className="text-primary-600 cursor-pointer hover:underline">{row.loadNo || '—'}</span>
                      </td>
                    )
                    if (col.key === 'fulfillmentCost') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap font-medium text-emerald-700">{row.fulfillmentCost}</td>
                    )
                    if (col.key === 'shippingCost') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap font-medium text-blue-700">{row.shippingCost}</td>
                    )
                    if (col.key === '_attachment') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                        <button onClick={() => setAttachOrder(row)}
                          className="flex items-center gap-1 text-[10px] text-primary-600 border border-primary-200 rounded-md px-2 py-1 hover:bg-primary-50">
                          <Paperclip size={11} /> {row.attachments.length}
                        </button>
                      </td>
                    )
                    if (col.key === '_action') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                        <ActionDropdown order={row} onAttachment={() => setAttachOrder(row)} onPrintLabels={() => setPrintOrder(row)} />
                      </td>
                    )
                    if (col.key === 'orderDynamicProperty') return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap text-gray-500 max-w-[120px] truncate" title={cellVal(row, col.key)}>
                        {cellVal(row, col.key)}
                      </td>
                    )
                    return (
                      <td key={col.key} className="py-2.5 px-3 whitespace-nowrap text-gray-600">
                        {cellVal(row, col.key)}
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

      {/* Modals */}
      {attachOrder    && <AttachmentModal    order={attachOrder}    onClose={() => setAttachOrder(null)} />}
      {printOrder     && <PrintLabelsModal    order={printOrder}     onClose={() => setPrintOrder(null)} />}
      {itemDetailOrder && <ItemLevelDetailsModal order={itemDetailOrder} onClose={() => setItemDetailOrder(null)} />}
    </div>
  )
}
