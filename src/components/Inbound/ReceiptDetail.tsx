import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, MoreHorizontal, Plus } from 'lucide-react'

// ─── Mock receipt data ────────────────────────────────────────────────────────
const MOCK_RECEIPTS: Record<string, {
  receiptNo: string
  customer: string
  facility: string
  title: string
  poNo: string
  reference: string
  transload: boolean
  rush: boolean
  carrier: string
  receiptType: string
  receiveType: string
  seal: string
  containerNo: string
  containerSize: string
  trailerSize: string
  trailerNo: string
  goodsType: string
  bol: string
  shippingMethod: string
  trackingNo: string
  note: string
  appointmentTime: string
  estimatedDeparture: string
  items: { index: number; item: string; uom: string; qty: number; lotNo: string; palletQty: number; supplier: string; goodsType: string; expiration: string }[]
  dynamicFields: string
  itemListDynamic: string
}> = {
  'RN-12337': {
    receiptNo: 'RN-12337', customer: 'TCL NORTH AMERICA-TCLNOR0001', facility: 'Innovation',
    title: 'ORG-122044', poNo: 'UI005316 backorder 1', reference: 'PRO0004104',
    transload: false, rush: false,
    carrier: '', receiptType: '', receiveType: '', seal: '',
    containerNo: '', containerSize: '', trailerSize: '', trailerNo: '',
    goodsType: 'Good', bol: '', shippingMethod: '',
    trackingNo: '', note: 'Cancel Reason:OLD',
    appointmentTime: '', estimatedDeparture: '',
    items: [{ index: 1, item: '02-32-00009', uom: 'EA', qty: 1, lotNo: '-', palletQty: 0, supplier: 'ORG-718492', goodsType: 'GOOD', expiration: '' }],
    dynamicFields: 'Dynamic Fields:',
    itemListDynamic: '02-32-00009',
  },
  'RN-134826': {
    receiptNo: 'RN-134826', customer: 'TCL NORTH AMERICA-TCLNOR0001', facility: 'Valley View',
    title: 'ORG-122044', poNo: 'BPXFERUN501', reference: 'OKD000026Z',
    transload: false, rush: false,
    carrier: '', receiptType: '', receiveType: '', seal: '',
    containerNo: '', containerSize: '', trailerSize: '', trailerNo: '',
    goodsType: 'Good', bol: '', shippingMethod: '',
    trackingNo: '', note: '',
    appointmentTime: '', estimatedDeparture: '',
    items: [{ index: 1, item: '02-32-00009', uom: 'EA', qty: 720, lotNo: '-', palletQty: 0, supplier: 'ORG-718492', goodsType: 'GOOD', expiration: '' }],
    dynamicFields: 'Dynamic Fields:',
    itemListDynamic: '02-32-00009',
  },
}

function FormSection({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl mb-4 overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
        <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
          {number}
        </span>
        <h2 className="text-sm font-bold text-gray-900">{title}</h2>
      </div>
      <div className="px-6 py-5">
        {children}
      </div>
    </div>
  )
}

function FormField({ label, required = false, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

function SelectInput({ value, placeholder, options = [] }: { value?: string; placeholder?: string; options?: string[] }) {
  return (
    <div className="relative">
      <select defaultValue={value || ''} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary-400 appearance-none bg-white pr-8">
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {value && <option value={value}>{value}</option>}
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  )
}

function TextInput({ value, placeholder }: { value?: string; placeholder?: string }) {
  return (
    <input type="text" defaultValue={value || ''} placeholder={placeholder || ''}
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary-400" />
  )
}

function Toggle({ checked }: { checked: boolean }) {
  return (
    <div className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-primary-500' : 'bg-gray-200'}`}>
      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </div>
  )
}

export default function ReceiptDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [dynExpanded, setDynExpanded] = useState(true)
  const [itemDynExpanded, setItemDynExpanded] = useState(true)

  const receipt = id ? (MOCK_RECEIPTS[id] ?? MOCK_RECEIPTS['RN-12337']) : MOCK_RECEIPTS['RN-12337']

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Back + header */}
      <button onClick={() => navigate('/inbound/inquiry')}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-5 transition-colors">
        <ArrowLeft size={14} /> Inbound Inquiry
      </button>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inbound Receipt Entry</h1>
        <button className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          Update Receipt
        </button>
      </div>

      {/* ── 1. Receipt Info ── */}
      <FormSection number={1} title="Receipt Info">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <FormField label="Customer" required>
            <SelectInput value={receipt.customer} />
          </FormField>
          <FormField label="Facility" required>
            <SelectInput value={receipt.facility} options={['Valley View','Innovation','Savannah DC']} />
          </FormField>
          <FormField label="Title" required>
            <div className="flex gap-1">
              <div className="flex-1 relative">
                <input type="text" defaultValue={receipt.title}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400 pr-8" />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X size={13} /></button>
              </div>
              <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><ChevronDown size={13} className="text-gray-400" /></button>
            </div>
          </FormField>
          <FormField label="Purchase Order No." required>
            <TextInput value={receipt.poNo} />
          </FormField>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <FormField label="Reference">
            <TextInput value={receipt.reference} />
          </FormField>
          <div className="flex flex-col justify-end">
            <FormField label="Transload">
              <div className="flex items-center gap-2 mt-1">
                <Toggle checked={receipt.transload} />
              </div>
            </FormField>
          </div>
          <div className="flex flex-col justify-end">
            <FormField label="Rush">
              <div className="flex items-center gap-2 mt-1">
                <Toggle checked={receipt.rush} />
              </div>
            </FormField>
          </div>
        </div>
      </FormSection>

      {/* ── 2. Freight Term ── */}
      <FormSection number={2} title="Freight Term">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <FormField label="Carrier">
            <SelectInput placeholder="Search carrier" />
          </FormField>
          <FormField label="Receipt Type">
            <SelectInput placeholder="Receipt Type" />
          </FormField>
          <FormField label="Receive Type">
            <SelectInput placeholder="Receive Type" />
          </FormField>
          <FormField label="Seal">
            <TextInput value={receipt.seal} placeholder="Enter seal no" />
          </FormField>
        </div>
        <div className="grid grid-cols-4 gap-4 mb-4">
          <FormField label="Container No.">
            <TextInput value={receipt.containerNo} placeholder="Enter container no" />
          </FormField>
          <FormField label="Container Size">
            <SelectInput placeholder="Container Size" />
          </FormField>
          <FormField label="Trailer Size">
            <SelectInput placeholder="Trailer Size" />
          </FormField>
          <FormField label="Trailer No.">
            <TextInput value={receipt.trailerNo} placeholder="Enter trailer no." />
          </FormField>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <FormField label="Goods Type">
            <SelectInput value={receipt.goodsType} options={['Good','Damaged','Mixed']} />
          </FormField>
          <FormField label="BOL">
            <TextInput value={receipt.bol} placeholder="Enter BOL" />
          </FormField>
          <FormField label="Shipping Method">
            <SelectInput placeholder="Shipping Method" />
          </FormField>
        </div>
        <FormField label="Tracking No">
          <TextInput placeholder="Enter Tracking No separated by commas" />
        </FormField>
        {receipt.note && (
          <div className="mt-4">
            <FormField label="Note">
              <div className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-orange-600 bg-orange-50 min-h-[36px]">
                {receipt.note}
              </div>
            </FormField>
          </div>
        )}
      </FormSection>

      {/* ── 3. Dates ── */}
      <FormSection number={3} title="Dates">
        <div className="grid grid-cols-2 gap-6">
          <FormField label="Appointment Time">
            <div className="relative">
              <input type="text" placeholder="Select date"
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary-400" />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
          </FormField>
          <FormField label="Estimated Time Of Departure">
            <div className="relative">
              <input type="text" placeholder="Select date"
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary-400" />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
          </FormField>
        </div>
      </FormSection>

      {/* ── 4. Item List ── */}
      <FormSection number={4} title="Item List">
        <div className="flex justify-end mb-3">
          <button className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
            <Plus size={13} /> Add Item Line
          </button>
        </div>
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['Index','Item','UOM','Qty','Lot #','Pallet Qty','Supplier','Goods Type','Expiration','Actions'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-500 uppercase tracking-wider text-[10px] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {receipt.items.map((item, i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-3 text-gray-500">#{item.index}</td>
                  <td className="py-3 px-3 text-primary-600 font-medium">{item.item}</td>
                  <td className="py-3 px-3 text-primary-600">{item.uom}</td>
                  <td className="py-3 px-3 text-gray-700 font-medium">{item.qty}</td>
                  <td className="py-3 px-3 text-gray-500">{item.lotNo}</td>
                  <td className="py-3 px-3 text-gray-700">{item.palletQty}</td>
                  <td className="py-3 px-3 text-primary-600">{item.supplier}</td>
                  <td className="py-3 px-3 text-primary-600 font-medium">{item.goodsType}</td>
                  <td className="py-3 px-3 text-gray-400">{item.expiration || '—'}</td>
                  <td className="py-3 px-3">
                    <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100">
                      <MoreHorizontal size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FormSection>

      {/* ── 5. Dynamic Fields ── */}
      <div className="bg-white border border-gray-200 rounded-xl mb-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center shrink-0">5</span>
            <h2 className="text-sm font-bold text-gray-900">Dynamic Fields</h2>
          </div>
          <button className="px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
            Update Dynamic Fields
          </button>
        </div>
        <div className="px-6 py-5">
          {/* Dynamic Fields section */}
          <button onClick={() => setDynExpanded(v => !v)}
            className="flex items-center gap-2 text-primary-600 text-sm font-medium mb-3">
            Dynamic Fields:
            <ChevronDown size={14} className={`transition-transform ${dynExpanded ? '' : '-rotate-90'}`} />
          </button>
          {dynExpanded && (
            <div className="text-sm text-gray-400 italic mb-4">— No dynamic fields —</div>
          )}

          {/* Item List Dynamic Fields */}
          <p className="text-sm font-medium text-gray-700 mb-2">Item List Dynamic Fields:</p>
          <button onClick={() => setItemDynExpanded(v => !v)}
            className="flex items-center gap-2 text-primary-600 text-sm font-medium">
            {receipt.itemListDynamic}
            <ChevronDown size={14} className={`transition-transform ${itemDynExpanded ? '' : '-rotate-90'}`} />
          </button>
          {itemDynExpanded && (
            <div className="mt-2 text-sm text-gray-400 italic">— No item dynamic fields —</div>
          )}
        </div>
      </div>
    </div>
  )
}

// small X helper used inside JSX
function X({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  )
}
