import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import OTIFDashboard from './components/Dashboard/OTIFDashboard'
import KPIDashboard from './components/Dashboard/KPIDashboard'
import InvoiceList from './components/Finance/InvoiceList'
import InvoiceDetail from './components/Finance/InvoiceDetail'
import RequestsView from './components/CollaborationCenter/RequestsView'
import SubmitRequestPage from './components/CollaborationCenter/SubmitRequestPage'
import WorkItemDetail from './components/CollaborationCenter/WorkItemDetail'
import InventoryActivity from './components/Inventory/InventoryActivity'
import WholesaleOrders from './components/Orders/WholesaleOrders'
import RetailOrders from './components/Orders/RetailOrders'
import OutboundInquiry from './components/Orders/OutboundInquiry'
import FreightQuote from './components/Outbound/FreightQuote'
import InboundInquiry from './components/Orders/InboundInquiry'
import ReceiptDetail from './components/Inbound/ReceiptDetail'
import Shipments from './components/Shipping/Shipments'
import ShipperShipmentManagement from './components/Shipping/ShipperShipmentManagement'
import CustomsEntries from './components/International/CustomsEntries'
import CustomsEntryDetail from './components/International/CustomsEntryDetail'
import IntlShipments from './components/International/IntlShipments'
import IntlShipmentDetail from './components/International/IntlShipmentDetail'
import Containers from './components/International/Containers'
import ContainerDetail from './components/International/ContainerDetail'
import DrayageLoads from './components/International/DrayageLoads'
import DrayageLoadDetail from './components/International/DrayageLoadDetail'
import IntlTracking from './components/International/IntlTracking'
import IntlTrackingDetail from './components/International/IntlTrackingDetail'
import IntlTrackingPortal from './components/International/IntlTrackingPortal'
import ShipmentTracking from './components/International/ShipmentTracking'
import AgentWorkstation from './components/Agents/AgentWorkstation'
import UserProfile from './components/UserProfile/UserProfile'
import InsightsPage from './components/Insights/InsightsPage'
import HomePage from './components/Home/HomePage'
import AccountManagement from './components/System/AccountManagement'
import CarrierAppointment from './components/Carrier/CarrierAppointment'
import AppointmentList from './components/Inbound/AppointmentList'
import ClaimList from './components/Finance/ClaimList'
import ShipmentsList from './components/Shipping/ShipmentsList'
import RoleManagement from './components/System/RoleManagement'
import OrderEntry from './components/Orders/OrderEntry'
import EntryList from './components/Yard/EntryList'
import EntryDetail from './components/Yard/EntryDetail'
import SalesOrderPage from './components/Orders/SalesOrder'
import MyInventory from './components/WarehouseMap/MyInventory'
import MonthlyKPI from './components/Insights/MonthlyKPI'
import InsightsSubPage from './components/Insights/InsightsSubPage'

import LandingPage from './components/Landing/LandingPage'

function App() {
  return (
    <Routes>
      {/* ── Landing Page — 无 Layout，独立全屏 ── */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/landing" element={<LandingPage />} />

      {/* ── Portal System — 所有原有路由移至 /portal/* ── */}
      <Route path="/portal" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="home" element={<HomePage />} />
        <Route path="dashboard/otif" element={<OTIFDashboard />} />
        <Route path="dashboard/kpi" element={<KPIDashboard />} />
        <Route path="finance/invoices" element={<InvoiceList />} />
        <Route path="finance/invoice/:invoiceNumber" element={<InvoiceDetail />} />

        {/* Service & Support — Requests */}
        <Route path="support" element={<Navigate to="/support/requests" replace />} />
        <Route path="support/requests" element={<RequestsView />} />
        <Route path="support/requests/new" element={<SubmitRequestPage />} />
        <Route path="support/item/:id" element={<WorkItemDetail />} />
        {/* Legacy collab redirects */}
        <Route path="collaboration" element={<Navigate to="/support/requests" replace />} />
        <Route path="collaboration/requests" element={<Navigate to="/support/requests" replace />} />
        <Route path="collaboration/requests/new" element={<Navigate to="/support/requests/new" replace />} />
        <Route path="collaboration/item/:id" element={<WorkItemDetail />} />

        {/* Sales Orders */}
        <Route path="sales/wholesale" element={<WholesaleOrders />} />
        <Route path="sales/retail" element={<RetailOrders />} />
        <Route path="sales/sales-order" element={<SalesOrderPage />} />

        {/* Outbound */}
        <Route path="outbound/inquiry" element={<OutboundInquiry />} />
        <Route path="outbound/freight-quote" element={<FreightQuote />} />
        <Route path="outbound/order-entry" element={<OrderEntry />} />

        {/* Inbound */}
        <Route path="inbound/inquiry" element={<InboundInquiry />} />
        <Route path="inbound/receipt/:id" element={<ReceiptDetail />} />

        {/* Inventory */}
        <Route path="inventory/activity" element={<InventoryActivity />} />

        {/* Shipping */}
        <Route path="shipping/shipments" element={<Shipments />} />
        <Route path="shipping/shipments-list" element={<ShipmentsList />} />
        <Route path="shipping/tracking" element={<Navigate to="/shipping/shipments-list" replace />} />
        <Route path="shipping/shipper-shipments" element={<ShipperShipmentManagement />} />

        {/* International */}
        <Route path="international/customs" element={<CustomsEntries />} />
        <Route path="international/customs/:id" element={<CustomsEntryDetail />} />
        <Route path="international/shipments" element={<IntlShipments />} />
        <Route path="international/shipments/:id" element={<IntlShipmentDetail />} />
        <Route path="international/containers" element={<Containers />} />
        <Route path="international/containers/:id" element={<ContainerDetail />} />
        <Route path="international/drayage" element={<DrayageLoads />} />
        <Route path="international/drayage/:id" element={<DrayageLoadDetail />} />
        <Route path="international/tracking" element={<IntlTracking />} />
        <Route path="international/tracking/:id" element={<IntlTrackingDetail />} />

        {/* Backup — End-to-End Tracking (moved from International) */}
        <Route path="backup/tracking" element={<IntlTracking />} />
        <Route path="backup/tracking/:id" element={<IntlTrackingDetail />} />
        <Route path="international/tracking2" element={<IntlTrackingPortal />} />
        <Route path="international/tracking2/:id" element={<IntlTrackingDetail />} />

        {/* International (new) - Shipment Tracking */}
        <Route path="international-new/tracking" element={<ShipmentTracking />} />

        {/* Agents / AI Native */}
        <Route path="agents" element={<AgentWorkstation />} />

        {/* Insights */}
        <Route path="insights" element={<InsightsPage />} />
        <Route path="insights/monthly-kpi" element={<MonthlyKPI />} />

        {/* User Profile */}
        <Route path="profile" element={<UserProfile />} />

        {/* System */}
        <Route path="system/accounts" element={<AccountManagement />} />
        <Route path="system/roles" element={<RoleManagement />} />

        {/* Carrier / Broker */}
        <Route path="carrier/appointment" element={<CarrierAppointment />} />

        {/* Inbound */}
        <Route path="inbound/appointment-list" element={<AppointmentList />} />

        {/* Finance — Claim */}
        <Route path="finance/claims" element={<ClaimList />} />

        {/* Yard Management — Entry Monitor */}
        <Route path="yard/entry-list" element={<EntryList />} />
        <Route path="yard/entry-detail/:id" element={<EntryDetail />} />

        {/* Warehouse Map */}
        <Route path="warehouse-map/my-inventory" element={<MyInventory />} />

        {/* Insights — Dashboards & Reports */}
        <Route path="insights/kpi"          element={<InsightsSubPage pageKey="kpi" />} />
        <Route path="insights/otif"         element={<InsightsSubPage pageKey="otif" />} />
        <Route path="insights/ticket"       element={<InsightsSubPage pageKey="ticket" />} />
        <Route path="insights/otif-summary" element={<InsightsSubPage pageKey="otif-summary" />} />
        <Route path="insights/lead-time"    element={<InsightsSubPage pageKey="lead-time" />} />
        <Route path="insights/penalties"    element={<InsightsSubPage pageKey="penalties" />} />
        <Route path="insights/routing"      element={<InsightsSubPage pageKey="routing" />} />
        <Route path="insights/root-cause"   element={<InsightsSubPage pageKey="root-cause" />} />
      </Route>

      {/* Fallback: also serve portal routes without /portal prefix (for direct navigation from NavSidebar) */}
      <Route path="/" element={<Layout />}>
        <Route path="outbound/order-entry" element={<OrderEntry />} />
        <Route path="outbound/inquiry" element={<OutboundInquiry />} />
        <Route path="outbound/freight-quote" element={<FreightQuote />} />
        {/* Yard Management */}
        <Route path="yard/entry-list" element={<EntryList />} />
        <Route path="yard/entry-detail/:id" element={<EntryDetail />} />
        {/* Shipping */}
        <Route path="shipping/shipments-list" element={<ShipmentsList />} />
        <Route path="international-new/tracking" element={<ShipmentTracking />} />
        {/* Sales Order */}
        <Route path="sales/wholesale" element={<WholesaleOrders />} />
        <Route path="sales/retail" element={<RetailOrders />} />
        <Route path="sales/sales-order" element={<SalesOrderPage />} />
        {/* Warehouse Map */}
        <Route path="warehouse-map/my-inventory" element={<MyInventory />} />
        {/* Inbound */}
        <Route path="inbound/inquiry" element={<InboundInquiry />} />
        <Route path="inbound/receipt/:id" element={<ReceiptDetail />} />
        <Route path="inbound/appointment-list" element={<AppointmentList />} />
        {/* Inventory */}
        <Route path="inventory/activity" element={<InventoryActivity />} />
        {/* Finance */}
        <Route path="finance/invoices" element={<InvoiceList />} />
        <Route path="finance/claims" element={<ClaimList />} />
        {/* Support */}
        <Route path="support/requests" element={<RequestsView />} />
        {/* Insights */}
        <Route path="insights/kpi"          element={<InsightsSubPage pageKey="kpi" />} />
        <Route path="insights/monthly-kpi"  element={<MonthlyKPI />} />
        <Route path="insights/otif"         element={<InsightsSubPage pageKey="otif" />} />
        <Route path="insights/monthly-kpi"  element={<MonthlyKPI />} />
        <Route path="insights/otif-summary" element={<InsightsSubPage pageKey="otif-summary" />} />
        <Route path="insights/lead-time"    element={<InsightsSubPage pageKey="lead-time" />} />
        <Route path="insights/penalties"    element={<InsightsSubPage pageKey="penalties" />} />
        <Route path="insights/routing"      element={<InsightsSubPage pageKey="routing" />} />
        <Route path="insights/root-cause"   element={<InsightsSubPage pageKey="root-cause" />} />
      </Route>
    </Routes>
  )
}

export default App
