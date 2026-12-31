import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bell, Boxes, Building2, Check,
  CheckCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList,
  CreditCard, DollarSign, Download, ExternalLink, Eye, FileBarChart2, Filter,
  LayoutDashboard, LoaderCircle, LogOut, Menu, Moon, MoreHorizontal, Package, PackagePlus, PanelLeftClose,
  PanelLeftOpen, PieChart as PieChartIcon, Plus, Search, Settings, ShieldCheck, ShoppingBag, ShoppingCart, Sun,
  TrendingUp, Truck, UserPlus, Users, Wallet, X, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { BusinessCustomersPage, WholesaleOrdersPage, WholesaleTransactionsPage } from './WholesalePages.jsx'
import { getOrderAmount, sampleBuyers as initialBuyers, samplePayments as initialPayments, sampleProducts as initialProducts, sampleSuppliers as initialSuppliers, sampleTransactions, sampleWholesaleOrders as initialOrders } from './wholesaleData.js'
import wholesaleBanner from './assets/wholesale-banner.jpg'
import LoginPage from './LoginPage.jsx'

const navItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Business Customers', to: '/customers', icon: Users },
  { label: 'Suppliers', to: '/suppliers', icon: Building2 },
  { label: 'Stock Management', to: '/stock', icon: Boxes },
  { label: 'Wholesale Orders', to: '/orders', icon: ShoppingBag },
  { label: 'Wholesale Transactions', to: '/transactions', icon: Activity },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Transaction Reports', to: '/reports', icon: FileBarChart2 },
  { label: 'Settings', to: '/settings', icon: Settings },
]
const currency = (amount) => `TZS ${new Intl.NumberFormat('en-TZ', { maximumFractionDigits: 0 }).format(amount)}`
const pageTitles = {
  '/buyers': ['Business Customers', 'Review each buyer’s business profile and order history.'],
  '/customers': ['Business Customers', 'Review each buyer’s business profile and order history.'],
  '/suppliers': ['Supplier Management', 'Manage supplier partners and their catalogues.'],
  '/stock': ['Stock Management', 'Track inventory levels across your catalogue.'],
  '/orders': ['Wholesale Orders', 'Review and manage incoming wholesale orders.'],
  '/transactions': ['Wholesale Transactions', 'Review linked order and payment activity.'],
  '/payments': ['Payment Management', 'Track payment activity and settlement status.'],
  '/reports': ['Transaction Reports', 'A clear view of your marketplace performance.'],
  '/settings': ['Settings', 'Manage your workspace preferences.'],
}

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useState(() => {
    try { return window.localStorage.getItem('wholesale-hub-theme') === 'dark' ? 'dark' : 'light' }
    catch { return 'light' }
  })
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [buyers, setBuyers] = useState(initialBuyers)
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [products, setProducts] = useState(initialProducts)
  const [orders] = useState(initialOrders)
  const [payments] = useState(initialPayments)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const [openMenu, setOpenMenu] = useState('')
  const [unread, setUnread] = useState(3)
  const [loggedOut, setLoggedOut] = useState(true)
  const [settings, setSettings] = useState({ email: true, order: true, stock: false, compact: false })
  const isDashboard = location.pathname === '/'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { window.localStorage.setItem('wholesale-hub-theme', theme) } catch { /* Storage may be disabled. */ }
  }, [theme])
  useEffect(() => {
    if (loggedOut && location.pathname !== '/login') {
      navigate('/login', { replace: true })
    }
  }, [loggedOut, location.pathname, navigate])
  useEffect(() => {
    setMobileNavOpen(false)
    setOpenMenu('')
  }, [location.pathname])
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3600)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    const closeOnOutside = (event) => {
      if (!event.target.closest('.sidebar-menu')) {
        setOpenMenu('')
      }
    }
    document.addEventListener('pointerdown', closeOnOutside)
    return () => document.removeEventListener('pointerdown', closeOnOutside)
  }, [])
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') setModal(null)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [])

  const openDetails = (type, record) => setModal({ kind: 'details', type: record === undefined ? 'transaction' : type, record: record ?? type })
  const showCreate = (type) => setModal({ kind: 'form', type })
  const addRecord = (type, values) => {
    const prefix = { buyer: 'BUY', supplier: 'SUP', product: 'PRD' }[type]
    const record = { ...values, id: `${prefix}-${Math.floor(1000 + Math.random() * 8999)}` }
    if (type === 'buyer') setBuyers((current) => [record, ...current])
    if (type === 'supplier') setSuppliers((current) => [record, ...current])
    if (type === 'product') setProducts((current) => [record, ...current])
    setModal(null)
    setToast(`${type[0].toUpperCase()}${type.slice(1)} added to this demo session. Nothing was saved to MySQL.`)
  }
  const navTo = (path) => {
    navigate(path)
    setOpenMenu('')
  }
  const businessCustomers = useMemo(() => buyers.map((buyer) => {
    const buyerOrders = orders.filter((order) => order.buyerId === buyer.id)
    const purchasedOrders = buyerOrders.filter((order) => order.status !== 'Cancelled')
    return {
      ...buyer,
      orderCount: buyerOrders.length,
      totalQuantity: purchasedOrders.reduce((sum, order) => sum + order.quantity, 0),
      totalPurchaseValue: purchasedOrders.reduce((sum, order) => sum + getOrderAmount(order), 0),
      latestOrderDate: buyerOrders.map((order) => order.orderDate).sort().at(-1) || null,
    }
  }), [buyers, orders])

  const handleAuthSuccess = (message) => {
    setLoggedOut(false)
    navigate('/')
    if (message) setToast(message)
  }

  if (loggedOut || location.pathname === '/login') {
    return (
      <>
        <LoginPage onSuccess={handleAuthSuccess} />
        {toast && <div className="toast" role="status"><span className="toast-check"><Check size={15} /></span>{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div>}
      </>
    )
  }

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''} ${mobileNavOpen ? 'mobile-nav-open' : ''} ${isDashboard ? 'is-dashboard' : ''}`}>
    <aside className="sidebar">
      <div className="sidebar-head"><Link className="brand" to="/" aria-label="Wholesale Hub home"><span className="brand-mark"><Boxes size={21} strokeWidth={2.2} /></span><span className="brand-name">wholesale<span>hub</span></span></Link><button className="collapse-control" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button></div>
      <div className="workspace-switch"><span className="workspace-avatar">W</span><span className="workspace-copy"><strong>West Coast Goods</strong><small>Wholesale workspace</small></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map(({ label, to, icon: Icon }) => <NavLink key={to} end={to === '/'} to={to} title={collapsed ? label : undefined} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.9} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-footer-controls">
          <div className="sidebar-utility-row">
            <div className="sidebar-menu">
              <button className={`icon-button notification-button ${openMenu === 'notifications' ? 'pressed' : ''}`} aria-label="Notifications" title="Notifications" aria-expanded={openMenu === 'notifications'} onClick={() => setOpenMenu(openMenu === 'notifications' ? '' : 'notifications')}><Bell size={18} />{unread > 0 && <i />}</button>
              {openMenu === 'notifications' && <div className="dropdown notification-dropdown sidebar-dropdown"><div className="dropdown-heading"><strong>Notifications</strong><button onClick={() => setUnread(0)}><CheckCheck size={14} /> Mark all read</button></div><button className="notification-item" onClick={() => navTo('/orders')}><span className="notice-dot purple-dot"/><span><strong>New wholesale order</strong><small>Northstar Retail Co. · 12 min ago</small></span></button><button className="notification-item" onClick={() => navTo('/stock')}><span className="notice-dot amber-dot"/><span><strong>Stock running low</strong><small>3 products need your attention</small></span></button><button className="notification-item" onClick={() => navTo('/payments')}><span className="notice-dot green-dot"/><span><strong>Payment received</strong><small>$2,860.00 · 2 hours ago</small></span></button><div className="dropdown-foot">Sample notifications · frontend demo</div></div>}
            </div>
            <button className="icon-button theme-toggle" type="button" title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
          </div>
          <div className="sidebar-menu sidebar-profile-menu">
            <button className="profile-trigger sidebar-profile-trigger" aria-expanded={openMenu === 'profile'} title={collapsed ? 'Alex Morgan' : undefined} onClick={() => setOpenMenu(openMenu === 'profile' ? '' : 'profile')}><span className="profile-avatar">AM</span><span className="profile-copy"><strong>Alex Morgan</strong><small>Administrator</small></span><ChevronDown size={14} /></button>
            {openMenu === 'profile' && <div className="dropdown profile-dropdown sidebar-dropdown"><div className="profile-menu-head"><span className="profile-avatar large">AM</span><span><strong>Alex Morgan</strong><small>admin@wholesalehub.demo</small></span></div><button onClick={() => { setOpenMenu(''); setToast('Administrator profile is sample data. Account management requires backend integration.') }}><Users size={15} /> My profile</button><button onClick={() => navTo('/settings')}><Settings size={15} /> Account settings</button><button className="logout-item" onClick={() => { setOpenMenu(''); setModal({ kind: 'logout' }) }}><LogOut size={15} /> Log out</button></div>}
          </div>
        </div>
        <div className="sidebar-orbit-decor" aria-hidden="true"><span className="sidebar-orbit orbit-a"/><span className="sidebar-orbit orbit-b"/><span className="sidebar-orbit orbit-c"/><i className="sidebar-orbit-dot dot-a"/><i className="sidebar-orbit-dot dot-b"/><i className="sidebar-orbit-dot dot-c"/></div>
      </div>
    </aside>

    <div className="main-column">
      <div className="dashboard-bg-circles" aria-hidden="true">
        <span className="bg-circle bg-circle-lg" />
        <span className="bg-circle bg-circle-md" />
        <span className="bg-circle bg-circle-sm" />
      </div>
      <header className="topbar">
        <button className="icon-button sidebar-toggle" aria-label="Toggle sidebar" onClick={() => { if (window.innerWidth < 800) setMobileNavOpen((value) => !value); else setCollapsed((value) => !value) }}><Menu size={19} /></button>
        <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={13} /><strong>{location.pathname === '/' ? 'Dashboard' : pageTitles[location.pathname]?.[0] || 'Dashboard'}</strong></div>
      </header>
      <main className="content-area">
        <Routes>
          <Route path="/" element={<Dashboard buyers={buyers} suppliers={suppliers} products={products} orders={orders} payments={payments} onCreate={showCreate} onNavigate={navTo} onDetails={openDetails} onInfo={() => setToast('All dashboard figures are illustrative frontend sample data and are not loaded from MySQL.')} />} />
          <Route path="/customers" element={<BusinessCustomersPage customers={businessCustomers} orders={orders} payments={payments} suppliers={suppliers} />} />
          <Route path="/buyers" element={<BusinessCustomersPage customers={businessCustomers} orders={orders} payments={payments} suppliers={suppliers} />} />
          <Route path="/suppliers" element={<DataPage key="suppliers" kind="suppliers" rows={suppliers} onCreate={() => showCreate('supplier')} onDetails={openDetails} />} />
          <Route path="/stock" element={<DataPage key="stock" kind="stock" rows={products} onCreate={() => showCreate('product')} onDetails={openDetails} />} />
          <Route path="/orders" element={<WholesaleOrdersPage orders={orders} buyers={buyers} suppliers={suppliers} payments={payments} />} />
          <Route path="/transactions" element={<WholesaleTransactionsPage transactions={sampleTransactions} buyers={buyers} suppliers={suppliers} onDetails={openDetails} />} />
          <Route path="/payments" element={<DataPage key="payments" kind="payments" rows={payments} onDetails={openDetails} />} />
          <Route path="/reports" element={<ReportsPage orders={orders} payments={payments} />} />
          <Route path="/settings" element={<SettingsPage settings={settings} onChange={setSettings} onSave={() => setToast('Preferences updated for this demo session only.')} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <footer className="app-footer"><span>© 2025 Wholesale Hub</span><span><span className="sample-led"/> Sample data · Not connected to MySQL</span><button onClick={() => setToast('Help centre is not connected in this demo.')}>Help & support <CircleHelp size={13} /></button></footer>
      </main>
    </div>

    {modal && <Modal modal={modal} onClose={() => setModal(null)} onSubmit={addRecord} onLogout={() => { setModal(null); setLoggedOut(true); navigate('/login', { replace: true }) }} />}
    {toast && <div className="toast" role="status"><span className="toast-check"><Check size={15} /></span>{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div>}
  </div>
}

function Dashboard({ buyers, suppliers, products, orders, payments, onCreate, onNavigate, onDetails, onInfo }) {
  const [period, setPeriod] = useState('Last 6 months')
  const [activeStatus, setActiveStatus] = useState('')
  const chartData = period === 'Last 7 days'
    ? [['Mon', 8, 5], ['Tue', 13, 8], ['Wed', 11, 7], ['Thu', 17, 11], ['Fri', 15, 10], ['Sat', 21, 14], ['Sun', 19, 12]]
    : period === 'Last 30 days'
      ? [['Week 1', 13, 8], ['Week 2', 18, 12], ['Week 3', 16, 11], ['Week 4', 24, 16]]
      : [['Jul', 11, 7], ['Aug', 20, 13], ['Sep', 25, 17], ['Oct', 22, 15], ['Nov', 25, 18], ['Dec', 35, 23]]
  const salesData = chartData.map(([month, sales, ordersValue]) => ({ month, sales, orders: ordersValue }))
  const statusData = [{ name: 'Delivered', value: 45, color: '#35b957' }, { name: 'Pending', value: 35, color: '#ff941b' }, { name: 'Cancelled', value: 20, color: '#8516d1' }]
  const stats = [
    { label: 'Total Buyers', value: '150', change: '12%', icon: Users, watermark: Users, href: '/buyers' },
    { label: 'Total Suppliers', value: '85', change: '8%', icon: Truck, watermark: Truck, href: '/suppliers' },
    { label: 'Total Products', value: '520', change: '15%', icon: Boxes, watermark: Package, href: '/stock' },
    { label: 'Wholesale Orders', value: '720', change: '18%', icon: ShoppingCart, watermark: ShoppingCart, href: '/orders' },
    { label: 'Total Payments', value: 'TZS 48.5M', change: '20%', icon: CreditCard, watermark: Wallet, href: '/payments' },
    { label: 'Total Revenue', value: 'TZS 62.3M', change: '25%', icon: TrendingUp, watermark: BarChart3, href: '/reports' },
  ]
  const overviewOrders = activeStatus ? orders.filter((order) => order.status === activeStatus) : orders.slice(0, 4)
  const selectStatus = (name) => setActiveStatus((current) => current === name ? '' : name)
  return <div className="dashboard-page">
    <div className="page-heading"><div><p className="eyebrow">TUESDAY, JUNE 24, 2025</p><h1>Good morning, Alex <span className="wave">✦</span></h1><p className="page-subtitle">Here's what's happening with your marketplace today.</p></div><button className="button-quiet" onClick={() => window.print()}><Download size={15} /> Export overview</button></div>
    <section className="welcome-banner wholesale-hero-banner" aria-label="Business to Business Wholesale">
      <img className="hero-banner-art" src={wholesaleBanner} alt="" aria-hidden="true" />
      <div className="hero-banner-scrim" aria-hidden="true" />
      <div className="welcome-content">
        <span className="banner-kicker"><span/> WHOLESALE HUB · B2B MARKETPLACE</span>
        <h2>Business to Business <span className="banner-title-pill">Wholesale</span></h2>
        <p>Manage buyers, suppliers, bulk stock, orders and payments in one smart workspace.</p>
      </div>
    </section>
    <div className="sample-notice"><span className="sample-led"/><strong>Sample data</strong><span>Illustrative figures for preview only. Live marketplace statistics will appear after backend integration.</span><button title="Learn about demo data" onClick={onInfo}><CircleHelp size={15}/></button></div>
    <section className="stats-grid" id="dashboard-analytics" aria-label="Dashboard statistics">{stats.map(({ label, value, change, icon: Icon, watermark: Watermark, href }) => <Link className="stat-card stat-card-v2" to={href} key={label}><span className="stat-icon-v2"><Icon size={20} strokeWidth={2.2}/></span><div className="stat-copy-v2"><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-change-v2"><ArrowUpRight size={13} strokeWidth={2.6}/>{change}</span></div><Watermark className="stat-watermark" size={62} strokeWidth={1.6} aria-hidden="true"/></Link>)}</section>
    <section className="analytics-grid">
      <article className="panel sales-panel"><div className="panel-header"><div className="panel-title-group"><span className="panel-title-icon"><BarChart3 size={18}/></span><div><h2>Sales Overview</h2><p>Revenue and order activity</p></div></div><div className="chart-controls"><div className="legend"><span><i className="legend-sales"/> Sales</span><span><i className="legend-orders"/> Orders</span></div><label className="select-wrap"><span className="sr-only">Reporting period</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>Last 6 months</option></select><ChevronDown size={13}/></label></div></div><div className="chart-summary"><strong>TZS 62.3M</strong><span className="positive-pill"><ArrowUpRight size={13}/> 25%</span><small>sample revenue</small></div><div className="sales-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={salesData} margin={{ top: 10, right: 10, bottom: 0, left: -12 }}><defs><linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9c24f0" stopOpacity={0.34}/><stop offset="65%" stopColor="#b968f7" stopOpacity={0.12}/><stop offset="100%" stopColor="#a52de5" stopOpacity={0}/></linearGradient></defs><CartesianGrid vertical={true} stroke="#f0e7f9" strokeDasharray="3 4"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6c5880', fontSize: 12 }} dy={9}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c5880', fontSize: 11 }} tickFormatter={(value) => `${value}M`}/><Tooltip contentStyle={{ border: '1px solid #e7d5f7', borderRadius: 10, boxShadow: '0 8px 24px rgba(72,12,138,.12)', fontSize: 13 }} formatter={(value, name) => [name === 'sales' ? `TZS ${value}M` : `${value} orders`, name === 'sales' ? 'Sales' : 'Orders']} labelStyle={{ color: '#3b125c', fontWeight: 700 }}/><Area type="monotone" dataKey="sales" stroke="#8916db" strokeWidth={3} fill="url(#salesGradient)" dot={{ r: 4, fill: '#fff', stroke: '#8916db', strokeWidth: 2.5 }} activeDot={{ r: 6, fill: '#8916db', strokeWidth: 3, stroke: '#fff' }}/><Area type="monotone" dataKey="orders" stroke="#b092cc" strokeWidth={2} strokeDasharray="5 4" fill="transparent" activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}/></AreaChart></ResponsiveContainer></div></article>
      <article className="panel distribution-panel"><div className="panel-header"><div className="panel-title-group"><span className="panel-title-icon"><PieChartIcon size={18}/></span><div><h2>Order Status Distribution</h2><p>Distribution by current status</p></div></div><button className="more-button" aria-label="View all order statuses" onClick={() => onNavigate('/orders')}><MoreHorizontal size={19}/></button></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={3} stroke="#fff" strokeWidth={2} onClick={(entry) => selectStatus(entry.name)}>{statusData.map((entry) => <Cell key={entry.name} fill={entry.color} opacity={activeStatus && activeStatus !== entry.name ? 0.42 : 1} cursor="pointer"/> )}</Pie><Tooltip formatter={(value, name) => [`${value}%`, name]} contentStyle={{ border: '1px solid #eadbf7', borderRadius: 10, fontSize: 13 }}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>720</strong><span>Orders</span></div></div><div className="status-legend">{statusData.map((item) => <button className={activeStatus === item.name ? 'selected' : ''} key={item.name} onClick={() => selectStatus(item.name)}><i style={{ background: item.color }}/><span>{item.name}</span><strong>{item.value}%</strong></button>)}</div><p className="chart-hint">Select a status to filter recent orders</p></article>
    </section>
    <section className="lower-grid"><article className="panel quick-panel quick-panel-v2"><div className="quick-heading"><div><span className="quick-icon"><Zap size={17} fill="currentColor"/></span><div><h2>Quick Actions</h2><p>Fast shortcuts</p></div></div></div><div className="quick-actions quick-actions-v2"><button onClick={() => onCreate('product')}><span><ShoppingCart size={20}/></span><b>Add Product</b></button><button onClick={() => onCreate('buyer')}><span><UserPlus size={20}/></span><b>Add Buyer</b></button><button onClick={() => onCreate('supplier')}><span><Truck size={20}/></span><b>Add Supplier</b></button><button onClick={() => onNavigate('/reports')}><span><FileBarChart2 size={20}/></span><b>View Reports</b></button></div></article>
      <article className="panel orders-panel"><div className="panel-header"><div className="panel-title-group"><span className="panel-title-icon"><ShoppingCart size={17}/></span><div><h2>Recent Wholesale Orders</h2><p>Latest sample order activity</p></div></div><button className="text-link" onClick={() => onNavigate('/orders')}>View all <ArrowRight size={14}/></button></div>{activeStatus && <div className="active-filter"><Filter size={12}/> Showing {activeStatus.toLowerCase()} orders <button onClick={() => setActiveStatus('')}>Clear</button></div>}<div className="table-wrap"><table><thead><tr><th>ORDER #</th><th>PRODUCT</th><th>QTY</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{overviewOrders.length ? overviewOrders.slice(0, 3).map((order) => <tr key={order.id} onClick={() => onDetails('order', order)} onKeyDown={(event) => event.key === 'Enter' && onDetails('order', order)} tabIndex="0" className="clickable-row"><td><strong className="order-id">{order.id}</strong></td><td>{order.product}</td><td>{order.items}</td><td><strong>{currency(order.total)}</strong></td><td><StatusBadge status={order.status}/></td></tr>) : <tr><td colSpan="5" className="empty-cell">No {activeStatus.toLowerCase()} orders in the sample.</td></tr>}</tbody></table></div><button className="mobile-view-all" onClick={() => onNavigate('/orders')}>View all orders <ArrowRight size={14}/></button></article>
    </section>
    <section className="lower-grid secondary-grid"><article className="panel payments-panel"><div className="panel-header"><div className="panel-title-group"><span className="panel-title-icon"><CreditCard size={17}/></span><div><h2>Recent Payments</h2><p>Latest sample payment activity</p></div></div><button className="text-link" onClick={() => onNavigate('/payments')}>View all <ArrowRight size={14}/></button></div><div className="table-wrap"><table><thead><tr><th>PAYMENT #</th><th>ORDER #</th><th>AMOUNT</th><th>DATE</th><th>STATUS</th></tr></thead><tbody>{payments.slice(0, 3).map((payment) => <tr key={payment.id} onClick={() => onDetails('payment', payment)} onKeyDown={(event) => event.key === 'Enter' && onDetails('payment', payment)} tabIndex="0" className="clickable-row"><td><strong className="order-id">{payment.id}</strong></td><td>{payment.order}</td><td><strong>{currency(payment.amount)}</strong></td><td>{payment.date.replace(' 2025', '')}</td><td><StatusBadge status={payment.status}/></td></tr>)}</tbody></table></div><button className="mobile-view-all" onClick={() => onNavigate('/payments')}>View all payments <ArrowRight size={14}/></button></article><article className="panel stock-panel"><div className="panel-header"><div className="panel-title-group"><span className="panel-title-icon warning-icon"><AlertTriangle size={17}/></span><div><h2>Low Stock Products</h2><p>Restock before you run out</p></div></div><button className="text-link" onClick={() => onNavigate('/stock')}>View all <ArrowRight size={14}/></button></div><div className="stock-list">{products.filter((product) => product.stock < 40).slice(0, 3).map((product) => <button className="stock-row" key={product.id} onClick={() => onDetails('product', product)}><span className="product-thumb"><Package size={17}/></span><span className="stock-copy"><strong>{product.name}</strong><small>{product.sku}</small></span><span className="stock-amount"><strong>{product.stock}</strong><small>left</small></span><StatusBadge status="Low stock"/><span className={`stock-meter ${product.stock < 25 ? 'critical' : ''}`}><i style={{ width: `${Math.max(15, product.stock / 60 * 100)}%` }}/></span></button>)}</div></article></section>
  </div>
}

function WarehouseArt() {
  return <div className="warehouse-art" aria-hidden="true"><div className="art-sun"/><div className="art-cloud cloud-one"/><div className="art-cloud cloud-two"/><div className="warehouse-building"><div className="warehouse-roof"/><div className="warehouse-door door-one"/><div className="warehouse-door door-two"/><div className="warehouse-window"/><div className="warehouse-sign">WHOLESALE <span>HUB</span></div></div><div className="art-crate crate-one"/><div className="art-crate crate-two"/><div className="art-road"/><div className="delivery-truck"><div className="truck-box"><span>W</span></div><div className="truck-cab"/><i className="truck-wheel wheel-one"/><i className="truck-wheel wheel-two"/></div><span className="motion-line motion-one"/><span className="motion-line motion-two"/></div>
}

function StatusBadge({ status }) {
  const className = status.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-badge ${className}`}><i/>{status}</span>
}

function DataPage({ kind, rows, onCreate, onDetails }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All statuses')
  const content = {
    buyers: { title: 'Buyer Management', description: 'Manage your wholesale buyer relationships.', action: 'Add buyer', columns: ['BUYER', 'CONTACT', 'LOCATION', 'ORDERS', 'STATUS'], get: (row) => [<span className="entity-cell"><span className="table-avatar buyer-avatar">{row.name.slice(0, 1)}</span><span><strong>{row.name}</strong><small>{row.id}</small></span></span>, <span>{row.contact}<small className="subcell">{row.email}</small></span>, row.location, row.orders, <StatusBadge status={row.status}/>], filter: (row) => `${row.name} ${row.contact} ${row.email} ${row.id}` },
    suppliers: { title: 'Supplier Management', description: 'Manage supplier partners and their catalogues.', action: 'Add supplier', columns: ['SUPPLIER', 'CONTACT', 'LOCATION', 'PRODUCTS', 'STATUS'], get: (row) => [<span className="entity-cell"><span className="table-avatar supplier-avatar">{row.name.slice(0, 1)}</span><span><strong>{row.name}</strong><small>{row.id}</small></span></span>, <span>{row.contact}<small className="subcell">{row.email}</small></span>, row.location, row.products, <StatusBadge status={row.status}/>], filter: (row) => `${row.name} ${row.contact} ${row.email} ${row.id}` },
    stock: { title: 'Stock Management', description: 'Track inventory levels across your catalogue.', action: 'Add product', columns: ['PRODUCT', 'SKU', 'CATEGORY', 'UNIT PRICE', 'STOCK', 'STATUS'], get: (row) => [<span className="entity-cell"><span className="product-thumb small-thumb"><Package size={15}/></span><span><strong>{row.name}</strong><small>{row.id}</small></span></span>, row.sku, row.category, currency(row.price), <strong className={row.stock < 25 ? 'low-stock-value' : ''}>{row.stock} units</strong>, <StatusBadge status={row.stock < 40 ? 'Low stock' : row.status}/>], filter: (row) => `${row.name} ${row.sku} ${row.id} ${row.category}`, statuses: ['All statuses', 'Low stock', 'In stock'] },
    orders: { title: 'Wholesale Orders', description: 'Review and manage incoming wholesale orders.', columns: ['ORDER', 'BUYER', 'ORDER DATE', 'ITEMS', 'TOTAL', 'STATUS'], get: (row) => [<strong className="order-id">{row.id}</strong>, row.buyer, row.date, `${row.items} items`, <strong>{currency(row.total)}</strong>, <StatusBadge status={row.status}/>], filter: (row) => `${row.id} ${row.buyer} ${row.status}`, statuses: ['All statuses', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] },
    payments: { title: 'Payment Management', description: 'Track payment activity and settlement status.', columns: ['PAYMENT', 'BUYER', 'DATE', 'METHOD', 'AMOUNT', 'STATUS'], get: (row) => [<strong className="order-id">{row.id}</strong>, row.buyer, row.date, row.method, <strong>{currency(row.amount)}</strong>, <StatusBadge status={row.status}/>], filter: (row) => `${row.id} ${row.buyer} ${row.method} ${row.status}`, statuses: ['All statuses', 'Paid', 'Partial', 'Pending', 'Unpaid'] },
  }[kind]
  const filtered = rows.filter((row) => content.filter(row).toLowerCase().includes(query.toLowerCase()) && (status === 'All statuses' || (kind === 'stock' ? (row.stock < 40 ? 'Low stock' : row.status) === status : row.status === status)))
  const title = pageTitles[`/${kind === 'stock' ? 'stock' : kind}`]?.[0] || content.title
  return <section className="data-page"><div className="page-heading"><div><p className="eyebrow">WORKSPACE / {content.title.toUpperCase()}</p><h1>{title}</h1><p className="page-subtitle">{content.description}</p></div>{content.action && <button className="button-primary" onClick={onCreate}><Plus size={16}/>{content.action}</button>}</div><div className="sample-notice compact-notice"><span className="sample-led"/><strong>Sample records</strong><span>Shown for demonstration only. Changes are not written to MySQL.</span></div><section className="panel data-panel"><div className="data-toolbar"><div><h2>{content.title}</h2><p>{filtered.length} records <span>·</span> Sample data</p></div><div className="table-tools"><label className="table-search"><Search size={15}/><input aria-label={`Search ${kind}`} placeholder={`Search ${kind}...`} value={query} onChange={(event) => setQuery(event.target.value)}/></label>{content.statuses && <label className="filter-select"><Filter size={14}/><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>{content.statuses.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={13}/></label>}</div></div><div className="table-wrap data-table-wrap"><table className="data-table"><thead><tr>{content.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{filtered.length ? filtered.map((row) => <tr key={row.id} className="clickable-row" tabIndex="0" onClick={() => onDetails(kind === 'stock' ? 'product' : kind.slice(0, -1), row)} onKeyDown={(event) => event.key === 'Enter' && onDetails(kind === 'stock' ? 'product' : kind.slice(0, -1), row)}>{content.get(row).map((value, index) => <td key={`${row.id}-${index}`}>{value}</td>)}</tr>) : <tr><td className="empty-cell" colSpan={content.columns.length}><span className="empty-icon"><Search size={19}/></span><strong>No matching records</strong><small>Try another search or clear the selected filter.</small></td></tr>}</tbody></table></div><div className="table-footer"><span>Showing {filtered.length ? 1 : 0}–{filtered.length} of {filtered.length} sample records</span><div><button disabled aria-label="Previous page"><ChevronLeft size={15}/></button><button className="current-page">1</button><button disabled aria-label="Next page"><ChevronRight size={15}/></button></div></div></section></section>
}

function ReportsPage({ orders, payments }) {
  const [period, setPeriod] = useState('This month')
  const paid = payments.filter((payment) => payment.status === 'Paid').reduce((sum, payment) => sum + payment.amount, 0)
  return <section className="reports-page"><div className="page-heading"><div><p className="eyebrow">WORKSPACE / REPORTS</p><h1>Transaction Reports</h1><p className="page-subtitle">A clear view of your marketplace performance.</p></div><button className="button-quiet" onClick={() => window.print()}><Download size={15}/> Export report</button></div><div className="sample-notice compact-notice"><span className="sample-led"/><strong>Illustrative report</strong><span>Totals below are calculated from the small sample records shown in this demo.</span></div><div className="report-controls"><span>Reporting period</span><label className="select-wrap"><select value={period} onChange={(event) => setPeriod(event.target.value)}><option>This month</option><option>Last 30 days</option><option>This year</option></select><ChevronDown size={13}/></label><button onClick={() => window.print()}><Download size={14}/> Download summary</button></div><div className="report-stat-grid"><ReportMetric label="Sample paid volume" value={currency(paid)} change="From paid sample payments" icon={DollarSign}/><ReportMetric label="Sample orders" value={orders.length.toLocaleString()} change="Orders currently shown" icon={ShoppingBag}/><ReportMetric label="Average order value" value={currency(orders.reduce((sum, item) => sum + item.total, 0) / orders.length)} change="Across sample orders" icon={Activity}/></div><div className="panel report-note"><span className="report-note-icon"><ShieldCheck size={18}/></span><div><h2>Live reports need backend integration</h2><p>These numbers are computed from frontend sample data and are not statistics from the preserved MySQL database. Connect a reporting API to display live transaction data.</p></div></div><section className="panel report-summary"><div className="panel-header"><div><h2>Report coverage</h2><p>Included in the current demonstration</p></div></div><div className="coverage-list"><span><Check size={15}/> Sample order volume and order value</span><span><Check size={15}/> Paid sample payment totals</span><span><Check size={15}/> Period selector interaction</span><span className="coverage-pending"><Activity size={15}/> Live database aggregation</span></div></section></section>
}
function ReportMetric({ label, value, change, icon: Icon }) { return <article className="report-metric"><span className="metric-icon"><Icon size={18}/></span><span>{label}</span><strong>{value}</strong><small>{change}</small></article> }

function SettingsPage({ settings, onChange, onSave }) {
  const toggle = (key) => onChange((current) => ({ ...current, [key]: !current[key] }))
  return <section className="settings-page"><div className="page-heading"><div><p className="eyebrow">WORKSPACE / PREFERENCES</p><h1>Settings</h1><p className="page-subtitle">Manage your workspace preferences.</p></div><button className="button-primary" onClick={onSave}><Check size={15}/> Save preferences</button></div><div className="settings-layout"><nav className="settings-tabs" aria-label="Settings sections"><a className="selected" href="#notifications"><Bell size={15}/> Notifications</a><a href="#display"><Eye size={15}/> Display</a><a href="#account" onClick={(event) => { event.preventDefault(); document.getElementById('account-settings').scrollIntoView({ behavior: 'smooth' }) }}><ShieldCheck size={15}/> Account</a></nav><div className="settings-content"><section className="panel settings-section" id="notifications"><div className="settings-section-head"><span className="settings-section-icon"><Bell size={17}/></span><div><h2>Notifications</h2><p>Choose the updates you receive in this demo.</p></div></div><ToggleRow title="Email updates" description="Receive a summary of marketplace activity." value={settings.email} onChange={() => toggle('email')}/><ToggleRow title="New order alerts" description="Get notified when a buyer places an order." value={settings.order} onChange={() => toggle('order')}/><ToggleRow title="Low stock reminders" description="A reminder when a product needs restocking." value={settings.stock} onChange={() => toggle('stock')}/></section><section className="panel settings-section" id="display"><div className="settings-section-head"><span className="settings-section-icon"><Eye size={17}/></span><div><h2>Display</h2><p>Adjust how the dashboard is presented.</p></div></div><ToggleRow title="Compact tables" description="Use denser rows when reviewing records." value={settings.compact} onChange={() => toggle('compact')}/></section><section className="panel settings-section account-section" id="account-settings"><div className="settings-section-head"><span className="settings-section-icon"><ShieldCheck size={17}/></span><div><h2>Account & data</h2><p>Connection details for this demonstration.</p></div></div><div className="connection-row"><span><span className="connection-dot"/> MySQL database</span><strong>Not connected</strong></div><p className="settings-disclaimer">The existing <code>b2b_wholesale_marketplace</code> database and its six tables are untouched. This frontend demo does not create, alter, or write database records.</p></section></div></div></section>
}
function ToggleRow({ title, description, value, onChange }) { return <div className="toggle-row"><span><strong>{title}</strong><small>{description}</small></span><button className={`toggle ${value ? 'on' : ''}`} role="switch" aria-checked={value} aria-label={title} onClick={onChange}><i/></button></div> }

function Modal({ modal, onClose, onSubmit, onLogout }) {
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitTimer = useRef(null)
  useEffect(() => () => window.clearTimeout(submitTimer.current), [])
  const formLabels = { buyer: 'Add buyer', supplier: 'Add supplier', product: 'Add product' }
  const type = modal.type
  const record = modal.record || {}
  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const required = type === 'product' ? ['name', 'sku', 'category', 'price', 'stock'] : ['name', 'contact', 'email', 'location']
    required.forEach((field) => { if (!String(values[field] || '').trim()) nextErrors[field] = 'This field is required.' })
    if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Enter a valid email address.'
    if (type === 'product' && values.price && Number(values.price) <= 0) nextErrors.price = 'Enter a price greater than zero.'
    if (type === 'product' && values.stock && Number(values.stock) < 0) nextErrors.stock = 'Stock cannot be negative.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const cleanValues = type === 'product'
      ? { ...values, price: Number(values.price), stock: Number(values.stock), supplier: values.supplier || 'Unassigned', status: Number(values.stock) < 40 ? 'Low stock' : 'In stock' }
      : { ...values, status: 'Active', ...(type === 'buyer' ? { orders: 0 } : { products: 0 }) }
    setIsSubmitting(true)
    submitTimer.current = window.setTimeout(() => onSubmit(type, cleanValues), 350)
  }
  const titleCase = (field) => field === 'sku' ? 'SKU' : field[0].toUpperCase() + field.slice(1)
  const fields = type === 'product' ? ['name', 'sku', 'category', 'price', 'stock', 'supplier'] : ['name', 'contact', 'email', 'location']
  const fieldType = (field) => field === 'email' ? 'email' : ['price', 'stock'].includes(field) ? 'number' : 'text'
  if (modal.kind === 'logout') return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="dialog logout-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-title"><button className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={18}/></button><span className="logout-symbol"><LogOut size={21}/></span><h2 id="logout-title">End this demo session?</h2><p>You can return to the dashboard, but authentication and server-side sign-out are not connected in this demonstration.</p><div className="dialog-actions"><button className="button-quiet" onClick={onClose}>Cancel</button><button className="button-danger" onClick={onLogout}><LogOut size={15}/> Log out</button></div></section></div>
  if (modal.kind === 'form') return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !isSubmitting && onClose()}><section className="dialog form-dialog" role="dialog" aria-modal="true" aria-labelledby="form-title" aria-busy={isSubmitting}><div className="dialog-heading"><span className="dialog-icon">{type === 'product' ? <PackagePlus size={18}/> : type === 'buyer' ? <Users size={18}/> : <Building2 size={18}/>}</span><div><h2 id="form-title">{formLabels[type]}</h2><p>New records are kept in frontend state for this demo only.</p></div><button className="dialog-close" onClick={onClose} disabled={isSubmitting} aria-label="Close dialog"><X size={18}/></button></div><form onSubmit={handleSubmit} noValidate><div className="form-grid">{fields.map((field) => <label key={field} className={field === 'name' || field === 'location' ? 'wide-field' : ''}><span>{titleCase(field)}{field !== 'supplier' && <i>*</i>}</span><input type={fieldType(field)} min={field === 'price' ? '0.01' : field === 'stock' ? '0' : undefined} step={field === 'price' ? '0.01' : undefined} placeholder={field === 'email' ? 'name@company.com' : field === 'price' ? '0.00' : field === 'stock' ? '0' : `Enter ${field === 'sku' ? 'a SKU' : field}` } value={values[field] || ''} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))} aria-invalid={Boolean(errors[field])}/>{errors[field] && <small className="field-error">{errors[field]}</small>}</label>)}</div><div className="form-disclaimer"><ShieldCheck size={15}/> Demo only. This form does not save to MySQL.</div><div className="dialog-actions"><button type="button" className="button-quiet" onClick={onClose} disabled={isSubmitting}>Cancel</button><button type="submit" className="button-primary" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle className="loading-spinner" size={15}/> Adding...</> : <><Plus size={15}/>{formLabels[type]}</>}</button></div></form></section></div>
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="dialog details-dialog" role="dialog" aria-modal="true" aria-labelledby="details-title"><div className="dialog-heading"><span className="dialog-icon"><ClipboardList size={18}/></span><div><p className="eyebrow">SAMPLE RECORD</p><h2 id="details-title">{record.id || 'Record details'}</h2></div><button className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={18}/></button></div><div className="detail-type"><span>{type[0].toUpperCase() + type.slice(1)} details</span><StatusBadge status={record.status || 'Sample'}/></div><div className="detail-list">{Object.entries(record).filter(([key]) => key !== 'status' && key !== 'kind' && key !== 'path' && key !== 'searchName').map(([key, value]) => <div key={key}><span>{titleCase(key)}</span><strong>{typeof value === 'number' && ['amount', 'total', 'price'].includes(key) ? currency(value) : String(value)}</strong></div>)}</div><div className="form-disclaimer"><ShieldCheck size={15}/> Illustrative sample record. Not loaded from or saved to MySQL.</div><div className="dialog-actions"><button className="button-quiet" onClick={onClose}>Close</button></div></section></div>
}

export default App
