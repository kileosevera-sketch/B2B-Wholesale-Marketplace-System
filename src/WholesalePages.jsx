import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, ClipboardList, CreditCard, Package, Search, ShieldCheck, ShoppingBag, Users, X } from 'lucide-react'
import { getOrderAmount } from './wholesaleData.js'
import { fetchWholesalePageData } from './api/wholesaleApi.js'

const currency = (amount) => `TZS ${new Intl.NumberFormat('en-TZ', { maximumFractionDigits: 0 }).format(amount || 0)}`
const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Dar_es_Salaam' })
const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Dar_es_Salaam' })
const dateOnly = (value) => value ? dateFormatter.format(new Date(value)) : 'Not recorded'
const dateTime = (value) => value ? dateTimeFormatter.format(new Date(value)) : 'Not recorded'
const dayValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : ''
const matchesDateRange = (value, from, to) => (!from || dayValue(value) >= from) && (!to || dayValue(value) <= to)
const paymentForOrder = (payments, orderId) => payments.filter((payment) => payment.orderId === orderId)
const apiEnabled = import.meta.env.VITE_USE_API === 'true'

function useRemotePageData(resource, demoData) {
  const [attempt, setAttempt] = useState(0)
  const [remote, setRemote] = useState({ data: null, loading: apiEnabled, error: null })
  useEffect(() => {
    if (!apiEnabled) return undefined
    const controller = new AbortController()
    setRemote((current) => ({ ...current, loading: true, error: null }))
    fetchWholesalePageData(resource, { signal: controller.signal }).then((data) => {
      setRemote({ data, loading: false, error: null })
    }).catch((error) => {
      if (!controller.signal.aborted) setRemote({ data: null, loading: false, error })
    })
    return () => controller.abort()
  }, [resource, attempt])
  return apiEnabled ? { ...remote, retry: () => setAttempt((current) => current + 1) } : { data: demoData, loading: false, error: null, retry: () => {} }
}

function PageLoading({ title }) {
  return <section className="wholesale-page"><div className="wh-loading panel" role="status"><span className="loading-spinner"/><div><strong>Loading {title.toLowerCase()}…</strong><small>Retrieving linked wholesale records.</small></div></div></section>
}
function PageError({ title, error, onRetry }) {
  return <section className="wholesale-page"><div className="wh-error panel" role="alert"><span className="wh-error-mark">!</span><div><strong>Could not load {title.toLowerCase()}</strong><small>{error?.message || 'The API did not return data.'}</small></div><button className="button-primary" onClick={onRetry}>Retry</button></div></section>
}

function PageHeading({ eyebrow, title, description, children }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-subtitle">{description}</p></div>{children}</div>
}
function SampleNotice({ children = 'Illustrative frontend records only. Not loaded from or saved to MySQL.' }) {
  return <div className="sample-notice compact-notice"><span className="sample-led"/><strong>Sample data</strong><span>{children}</span></div>
}
function Badge({ status }) {
  return <span className={`status-badge ${status.toLowerCase().replaceAll(' ', '-')}`}><i/>{status}</span>
}
function EmptyState({ title = 'No matching records', message = 'Change the search or filters to see sample records.' }) {
  return <tr><td className="empty-cell" colSpan="20"><span className="empty-icon"><Search size={19}/></span><strong>{title}</strong><small>{message}</small></td></tr>
}
function SearchInput({ value, onChange, label, placeholder }) {
  return <label className="table-search"><Search size={15}/><input aria-label={label} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)}/></label>
}
function SelectFilter({ label, value, onChange, options }) {
  return <label className="filter-select"><span className="sr-only">{label}</span><select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={13}/></label>
}
function DateFilters({ from, to, onFrom, onTo }) {
  return <div className="date-filter-group"><label><CalendarDays size={14}/><span className="sr-only">From date</span><input aria-label="From date" type="date" value={from} onChange={(event) => onFrom(event.target.value)}/></label><span>to</span><label><CalendarDays size={14}/><span className="sr-only">To date</span><input aria-label="To date" type="date" value={to} onChange={(event) => onTo(event.target.value)}/></label></div>
}
function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const start = total ? (page - 1) * pageSize + 1 : 0
  const end = Math.min(page * pageSize, total)
  return <div className="table-footer"><span>Showing {start}–{end} of {total} sample records</span><div className="pagination-controls"><label>Rows <select aria-label="Rows per page" value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}><option value="5">5</option><option value="10">10</option><option value="20">20</option></select></label><button aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={15}/></button><span className="page-indicator">{page} / {pages}</span><button aria-label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)}><ChevronRight size={15}/></button></div></div>
}
function SummaryMetric({ icon: Icon, label, value, detail, tint = '' }) {
  return <article className={`wh-summary-card ${tint}`}><span className="wh-summary-icon"><Icon size={17}/></span><span className="wh-summary-label">{label}</span><strong>{value}</strong><small>{detail}</small></article>
}
function usePagedRows(rows, initialSize = 5) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialSize)
  const visible = rows.slice((page - 1) * pageSize, page * pageSize)
  const changePageSize = (size) => { setPageSize(size); setPage(1) }
  return { page, pageSize, visible, setPage, changePageSize }
}

export function WholesaleTransactionsPage(props) {
  const remote = useRemotePageData('transactions', { transactions: props.transactions, buyers: props.buyers, suppliers: props.suppliers })
  const transactions = remote.data?.transactions ?? props.transactions
  const buyers = remote.data?.buyers ?? props.buyers
  const suppliers = remote.data?.suppliers ?? props.suppliers
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [query, setQuery] = useState('')
  const [buyer, setBuyer] = useState('all')
  const [supplier, setSupplier] = useState('all')
  const [status, setStatus] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const filtered = useMemo(() => transactions.filter((item) => {
    const haystack = `${item.transactionId} ${item.orderId} ${item.buyerName} ${item.supplierName} ${item.productName} ${item.productSku} ${item.reference || ''}`.toLowerCase()
    return haystack.includes(query.toLowerCase()) && (buyer === 'all' || item.buyerId === buyer) && (supplier === 'all' || item.supplierId === supplier) && (status === 'all' || item.status === status) && matchesDateRange(item.paidAt || item.orderDate, from, to)
  }).sort((a, b) => new Date(b.paidAt || b.orderDate) - new Date(a.paidAt || a.orderDate)), [transactions, query, buyer, supplier, status, from, to])
  const paging = usePagedRows(filtered)
  const activeTransactions = filtered.filter((item) => item.orderStatus !== 'Cancelled')
  const orderValue = activeTransactions.reduce((sum, item) => sum + item.orderAmount, 0)
  const collected = activeTransactions.reduce((sum, item) => sum + item.amount, 0)
  const outstanding = Math.max(0, orderValue - collected)
  if (remote.loading) return <PageLoading title="wholesale transactions"/>
  if (remote.error) return <PageError title="wholesale transactions" error={remote.error} onRetry={remote.retry}/>
  return <section className="wholesale-page transactions-page">
    <PageHeading eyebrow="WORKSPACE / WHOLESALE TRANSACTIONS" title="Wholesale Transactions" description="Review order value, payment activity, and collected revenue."/>
    <SampleNotice>Linked sample view from buyers, suppliers, stocks, orders, and payments. No MySQL schema is connected.</SampleNotice>
    <div className="wh-summary-grid"><SummaryMetric icon={ClipboardList} label="Transactions" value={filtered.length} detail="In current results"/><SummaryMetric icon={ShoppingBag} label="Order value" value={currency(orderValue)} detail="Excludes cancelled orders" tint="violet"/><SummaryMetric icon={CircleDollarSign} label="Payments received" value={currency(collected)} detail="Sample recorded payment value" tint="green"/><SummaryMetric icon={CreditCard} label="Outstanding" value={currency(outstanding)} detail="Unpaid or remaining sample balance" tint="amber"/></div>
    <section className="panel data-panel wh-data-panel"><div className="data-toolbar wh-toolbar"><div><h2>Transaction register</h2><p>{filtered.length} linked records <span>·</span> One product type per wholesale order</p></div><div className="table-tools wh-filters"><SearchInput value={query} onChange={(value) => { setQuery(value); paging.setPage(1) }} label="Search transactions" placeholder="Search ID, business, product..."/><DateFilters from={from} to={to} onFrom={(value) => { setFrom(value); paging.setPage(1) }} onTo={(value) => { setTo(value); paging.setPage(1) }}/><SelectFilter label="Filter by buyer" value={buyer} onChange={(value) => { setBuyer(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All buyers' }, ...buyers.map((item) => ({ value: item.id, label: item.name }))]}/><SelectFilter label="Filter by supplier" value={supplier} onChange={(value) => { setSupplier(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All suppliers' }, ...suppliers.map((item) => ({ value: item.id, label: item.name }))]}/><SelectFilter label="Filter by payment status" value={status} onChange={(value) => { setStatus(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All payment statuses' }, ...[...new Set(transactions.map((item) => item.status))].map((item) => ({ value: item, label: item }))]}/></div></div><div className="table-wrap data-table-wrap"><table className="data-table wh-table transaction-table"><thead><tr><th>TRANSACTION</th><th>ORDER</th><th>ORDER STATUS</th><th>BUYER</th><th>SUPPLIER</th><th>PRODUCT</th><th>QTY</th><th>UNIT PRICE</th><th>ORDER TOTAL</th><th>PAID</th><th>BALANCE</th><th>METHOD</th><th>REFERENCE</th><th>PAYMENT DATE</th><th>PAYMENT STATUS</th></tr></thead><tbody>{paging.visible.length ? paging.visible.map((item) => {
      const balance = item.orderStatus === 'Cancelled' ? 0 : Math.max(0, (item.orderAmount || 0) - (item.amount || 0))
      return <tr key={item.transactionId} className="clickable-row" tabIndex="0" onClick={() => setSelectedTransaction(item)} onKeyDown={(event) => event.key === 'Enter' && setSelectedTransaction(item)}><td><strong className="order-id">{item.transactionId}</strong></td><td>{item.orderId}</td><td><Badge status={item.orderStatus || 'Pending'}/></td><td>{item.buyerName}</td><td>{item.supplierName}</td><td><span className="product-name-cell">{item.productName}<small>{item.productSku}</small></span></td><td>{item.quantity}</td><td>{currency(item.unitPrice)}</td><td><strong>{currency(item.orderAmount)}</strong></td><td><strong>{currency(item.amount)}</strong></td><td className={balance > 0 ? 'low-stock-value' : ''}><strong>{currency(balance)}</strong></td><td>{item.method || 'Not recorded'}</td><td>{item.reference || '—'}</td><td>{dateTime(item.paidAt)}</td><td><Badge status={item.status}/></td></tr>
    }) : <EmptyState/>}</tbody></table></div><Pagination {...paging} total={filtered.length} onPageChange={paging.setPage} onPageSizeChange={paging.changePageSize}/></section>
    {selectedTransaction && <TransactionDialog transaction={selectedTransaction} buyers={buyers} suppliers={suppliers} onClose={() => setSelectedTransaction(null)}/>}
  </section>
}

export function BusinessCustomersPage(props) {
  const remote = useRemotePageData('business-customers', { customers: props.customers, orders: props.orders, payments: props.payments, suppliers: props.suppliers })
  const customers = remote.data?.customers ?? props.customers
  const orders = remote.data?.orders ?? props.orders
  const payments = remote.data?.payments ?? props.payments
  const suppliers = remote.data?.suppliers ?? props.suppliers ?? []
  const onOpenOrder = props.onOpenOrder || (() => {})
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const filtered = useMemo(() => customers.filter((customer) => `${customer.id} ${customer.name} ${customer.contact} ${customer.email} ${customer.phone} ${customer.location}`.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || customer.status === status)), [customers, query, status])
  const paging = usePagedRows(filtered, 10)
  if (remote.loading) return <PageLoading title="business customers"/>
  if (remote.error) return <PageError title="business customers" error={remote.error} onRetry={remote.retry}/>
  return <section className="wholesale-page customers-page">
    <PageHeading eyebrow="WORKSPACE / BUSINESS CUSTOMERS" title="Business Customers" description="See each buyer’s account, order volume, and purchase history."/>
    <SampleNotice>Customer summaries and related order history are generated from clearly labeled frontend sample records.</SampleNotice>
    <div className="wh-summary-grid customer-summary-grid"><SummaryMetric icon={Users} label="Business customers" value={customers.length} detail="Sample buyer profiles"/><SummaryMetric icon={ShoppingBag} label="Wholesale orders" value={orders.length} detail="Across all sample customers" tint="violet"/><SummaryMetric icon={Package} label="Purchased quantity" value={customers.reduce((sum, item) => sum + item.totalQuantity, 0)} detail="Units across linked orders" tint="green"/><SummaryMetric icon={CircleDollarSign} label="Purchase value" value={currency(customers.reduce((sum, item) => sum + item.totalPurchaseValue, 0))} detail="Sample gross order value" tint="amber"/></div>
    <section className="panel data-panel wh-data-panel"><div className="data-toolbar wh-toolbar"><div><h2>Customer directory</h2><p>{filtered.length} businesses <span>·</span> Click a row to inspect order history</p></div><div className="table-tools wh-filters"><SearchInput value={query} onChange={(value) => { setQuery(value); paging.setPage(1) }} label="Search business customers" placeholder="Search business or contact..."/><SelectFilter label="Filter customer status" value={status} onChange={(value) => { setStatus(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All customer statuses' }, ...[...new Set(customers.map((item) => item.status))].map((item) => ({ value: item, label: item }))]}/></div></div><div className="table-wrap data-table-wrap"><table className="data-table wh-table customer-table"><thead><tr><th>BUSINESS / CUSTOMER</th><th>CONTACT</th><th>REGISTERED</th><th>ORDERS</th><th>QTY PURCHASED</th><th>TOTAL PURCHASE VALUE</th><th>LATEST ORDER</th><th>STATUS</th></tr></thead><tbody>{paging.visible.length ? paging.visible.map((customer) => <tr key={customer.id} className="clickable-row" tabIndex="0" onClick={() => setSelectedCustomer(customer)} onKeyDown={(event) => event.key === 'Enter' && setSelectedCustomer(customer)}><td><span className="entity-cell"><span className="table-avatar buyer-avatar">{customer.name.slice(0, 1)}</span><span><strong>{customer.name}</strong><small>{customer.id}</small></span></span></td><td>{customer.contact}<small className="subcell">{customer.email}</small><small className="subcell">{customer.phone}</small></td><td>{dateOnly(customer.registeredAt)}</td><td><strong>{customer.orderCount}</strong></td><td>{customer.totalQuantity}</td><td><strong>{currency(customer.totalPurchaseValue)}</strong></td><td>{dateOnly(customer.latestOrderDate)}</td><td><Badge status={customer.status}/></td></tr>) : <EmptyState/>}</tbody></table></div><Pagination {...paging} total={filtered.length} onPageChange={paging.setPage} onPageSizeChange={paging.changePageSize}/></section>
    {selectedCustomer && <CustomerDialog customer={selectedCustomer} orders={orders.filter((item) => item.buyerId === selectedCustomer.id)} payments={payments} onClose={() => setSelectedCustomer(null)} onOpenOrder={(order) => { setSelectedOrder(order); setSelectedCustomer(null); onOpenOrder(order) }}/>}
    {selectedOrder && <OrderDialog order={selectedOrder} payments={payments} buyers={customers} suppliers={suppliers} onClose={() => setSelectedOrder(null)} onBack={() => { setSelectedOrder(null); setSelectedCustomer(customers.find((item) => item.id === selectedOrder.buyerId)) }}/ >}
  </section>
}

export function WholesaleOrdersPage(props) {
  const remote = useRemotePageData('wholesale-orders', { orders: props.orders, buyers: props.buyers, suppliers: props.suppliers, payments: props.payments })
  const orders = remote.data?.orders ?? props.orders
  const buyers = remote.data?.buyers ?? props.buyers
  const suppliers = remote.data?.suppliers ?? props.suppliers
  const payments = remote.data?.payments ?? props.payments
  const [query, setQuery] = useState('')
  const [buyer, setBuyer] = useState('all')
  const [supplier, setSupplier] = useState('all')
  const [product, setProduct] = useState('all')
  const [status, setStatus] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState('newest')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const products = [...new Map(orders.map((order) => [order.productId, { id: order.productId, name: order.productName }])).values()]
  const filtered = useMemo(() => {
    const result = orders.filter((item) => `${item.id} ${item.buyerName} ${item.supplierName} ${item.productName} ${item.productSku}`.toLowerCase().includes(query.toLowerCase()) && (buyer === 'all' || item.buyerId === buyer) && (supplier === 'all' || item.supplierId === supplier) && (product === 'all' || item.productId === product) && (status === 'all' || item.status === status) && matchesDateRange(item.orderDate, from, to))
    const sorters = { newest: (a, b) => new Date(b.orderDate) - new Date(a.orderDate), oldest: (a, b) => new Date(a.orderDate) - new Date(b.orderDate), value: (a, b) => getOrderAmount(b) - getOrderAmount(a), buyer: (a, b) => a.buyerName.localeCompare(b.buyerName), order: (a, b) => a.id.localeCompare(b.id) }
    return result.sort(sorters[sort])
  }, [orders, query, buyer, supplier, product, status, from, to, sort])
  const paging = usePagedRows(filtered)
  if (remote.loading) return <PageLoading title="wholesale orders"/>
  if (remote.error) return <PageError title="wholesale orders" error={remote.error} onRetry={remote.retry}/>
  return <section className="wholesale-page orders-page">
    <PageHeading eyebrow="WORKSPACE / WHOLESALE ORDERS" title="Wholesale Orders" description="Inspect buyers, suppliers, single-product orders, quantities, and payments."/>
    <SampleNotice>Each sample order contains exactly one product type. Multiple products use separate orders, as required.</SampleNotice>
    <div className="wh-summary-grid"><SummaryMetric icon={ShoppingBag} label="Orders" value={filtered.length} detail="Matching current filters"/><SummaryMetric icon={CircleDollarSign} label="Gross order value" value={currency(filtered.filter((item) => item.status !== 'Cancelled').reduce((sum, item) => sum + getOrderAmount(item), 0))} detail="Excludes cancelled orders" tint="violet"/><SummaryMetric icon={Package} label="Units ordered" value={filtered.filter((item) => item.status !== 'Cancelled').reduce((sum, item) => sum + item.quantity, 0)} detail="Across non-cancelled orders" tint="green"/><SummaryMetric icon={CreditCard} label="Related payments" value={filtered.reduce((sum, item) => sum + paymentForOrder(payments, item.id).length, 0)} detail="Sample payment records" tint="amber"/></div>
    <section className="panel data-panel wh-data-panel"><div className="data-toolbar wh-toolbar"><div><h2>Wholesale order register</h2><p>{filtered.length} matching orders <span>·</span> One product type per order</p></div><div className="table-tools wh-filters"><SearchInput value={query} onChange={(value) => { setQuery(value); paging.setPage(1) }} label="Search wholesale orders" placeholder="Search order, buyer, product..."/><DateFilters from={from} to={to} onFrom={(value) => { setFrom(value); paging.setPage(1) }} onTo={(value) => { setTo(value); paging.setPage(1) }}/><SelectFilter label="Filter orders by buyer" value={buyer} onChange={(value) => { setBuyer(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All buyers' }, ...buyers.map((item) => ({ value: item.id, label: item.name }))]}/><SelectFilter label="Filter orders by supplier" value={supplier} onChange={(value) => { setSupplier(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All suppliers' }, ...suppliers.map((item) => ({ value: item.id, label: item.name }))]}/><SelectFilter label="Filter orders by product" value={product} onChange={(value) => { setProduct(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All products' }, ...products.map((item) => ({ value: item.id, label: item.name }))]}/><SelectFilter label="Filter orders by status" value={status} onChange={(value) => { setStatus(value); paging.setPage(1) }} options={[{ value: 'all', label: 'All statuses' }, ...[...new Set(orders.map((item) => item.status))].map((item) => ({ value: item, label: item }))]}/><SelectFilter label="Sort wholesale orders" value={sort} onChange={setSort} options={[{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'value', label: 'Highest value' }, { value: 'buyer', label: 'Buyer A–Z' }, { value: 'order', label: 'Order ID' }]}/></div></div><div className="table-wrap data-table-wrap"><table className="data-table wh-table order-register-table"><thead><tr><th>ORDER ID</th><th>BUSINESS CUSTOMER</th><th>SUPPLIER</th><th>PURCHASED PRODUCT</th><th>QTY</th><th>UNIT PRICE</th><th>ORDER TOTAL</th><th>ORDER DATE</th><th>STATUS</th></tr></thead><tbody>{paging.visible.length ? paging.visible.map((order) => <tr key={order.id} className="clickable-row" tabIndex="0" onClick={() => setSelectedOrder(order)} onKeyDown={(event) => event.key === 'Enter' && setSelectedOrder(order)}><td><strong className="order-id">{order.id}</strong></td><td>{order.buyerName}<small className="subcell">{order.buyerId}</small></td><td>{order.supplierName}<small className="subcell">{order.supplierId}</small></td><td><span className="product-name-cell">{order.productName}<small>{order.productSku}</small></span></td><td>{order.quantity}</td><td>{currency(order.unitPrice)}</td><td><strong>{currency(getOrderAmount(order))}</strong></td><td>{dateTime(order.orderDate)}</td><td><Badge status={order.status}/></td></tr>) : <EmptyState/>}</tbody></table></div><Pagination {...paging} total={filtered.length} onPageChange={paging.setPage} onPageSizeChange={paging.changePageSize}/></section>
    {selectedOrder && <OrderDialog order={selectedOrder} payments={payments} buyers={buyers} suppliers={suppliers} onClose={() => setSelectedOrder(null)}/>}
  </section>
}

function CustomerDialog({ customer, orders, payments, onClose, onOpenOrder }) {
  const purchasedOrders = orders.filter((order) => order.status !== 'Cancelled')
  const total = purchasedOrders.reduce((sum, order) => sum + getOrderAmount(order), 0)
  const totalQuantity = purchasedOrders.reduce((sum, order) => sum + order.quantity, 0)
  const paid = purchasedOrders.reduce((sum, order) => sum + paymentForOrder(payments, order.id).reduce((amount, payment) => amount + payment.amount, 0), 0)
  const latestOrder = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))[0]
  return <Dialog title={customer.name} eyebrow="BUSINESS CUSTOMER PROFILE" onClose={onClose}>
    <div className="profile-intro"><span className="table-avatar buyer-avatar large-avatar">{customer.name.slice(0, 1)}</span><div><h3>{customer.name}</h3><span>{customer.id} <Badge status={customer.status}/></span></div></div>
    <div className="detail-grid"><Detail label="Primary contact" value={customer.contact}/><Detail label="Email" value={customer.email}/><Detail label="Phone" value={customer.phone}/><Detail label="Location" value={customer.location}/><Detail label="Registered" value={dateOnly(customer.registeredAt)}/><Detail label="Order count" value={orders.length}/><Detail label="Purchased quantity" value={`${totalQuantity} units`}/><Detail label="Purchase value" value={currency(total)}/><Detail label="Payments recorded" value={currency(paid)}/><Detail label="Latest order" value={dateTime(latestOrder?.orderDate)}/></div>
    <div className="dialog-subheading"><div><h3>Wholesale order history</h3><p>Each order is one product type. Open an order to review payment details.</p></div><span className="mini-count">{orders.length} orders</span></div>
    <div className="history-list">{orders.length ? orders.map((order) => {
      const orderPayments = paymentForOrder(payments, order.id)
      const orderPaid = orderPayments.reduce((sum, payment) => sum + payment.amount, 0)
      const paymentLabels = orderPayments.map((payment) => `${payment.status} ${currency(payment.amount)}`).join(', ')
      return <button key={order.id} className="history-order" onClick={() => onOpenOrder(order)}><span className="history-icon"><ShoppingBag size={15}/></span><span className="history-copy"><strong>{order.id} · {order.productName}</strong><small>{order.quantity} units · {dateOnly(order.orderDate)} · {order.supplierName} · {paymentLabels || 'No payment record'}</small></span><span className="history-total">{currency(getOrderAmount(order))}<Badge status={order.status}/></span></button>
    }) : <div className="inline-empty">This customer has no sample wholesale orders.</div>}</div>
    <div className="detail-note"><ShieldCheck size={15}/> Profile and purchase history are illustrative sample data. Cancelled orders are excluded from purchase totals.</div>
  </Dialog>
}
function OrderDialog({ order, payments, buyers = [], suppliers = [], onClose, onBack }) {
  const relatedPayments = paymentForOrder(payments, order.id)
  const buyer = buyers.find((item) => item.id === order.buyerId)
  const supplier = suppliers.find((item) => item.id === order.supplierId)
  const paid = relatedPayments.reduce((sum, payment) => sum + payment.amount, 0)
  return <Dialog title={order.id} eyebrow="WHOLESALE ORDER DETAILS" onClose={onClose} onBack={onBack}><div className="order-detail-banner"><span className="dialog-icon"><ShoppingBag size={18}/></span><span><strong>{order.productName}</strong><small>{order.productSku} · one product type on this order</small></span><Badge status={order.status}/></div><div className="detail-grid"><Detail label="Order ID" value={order.id}/><Detail label="Order date" value={dateTime(order.orderDate)}/><Detail label="Business customer" value={`${order.buyerName} (${order.buyerId})`}/><Detail label="Buyer contact" value={buyer?.contact}/><Detail label="Buyer email" value={buyer?.email}/><Detail label="Buyer phone" value={buyer?.phone}/><Detail label="Supplier" value={`${order.supplierName} (${order.supplierId})`}/><Detail label="Supplier contact" value={supplier?.contact}/><Detail label="Supplier email" value={supplier?.email}/><Detail label="Supplier phone" value={supplier?.phone}/><Detail label="Product" value={`${order.productName} · ${order.productSku}`}/><Detail label="Quantity" value={`${order.quantity} units`}/><Detail label="Unit price" value={currency(order.unitPrice)}/><Detail label="Order total" value={currency(getOrderAmount(order))}/></div><div className="pricing-breakdown"><span>{order.quantity} × {currency(order.unitPrice)}</span><strong>{currency(getOrderAmount(order))}</strong></div><div className="dialog-subheading"><div><h3>Related payments</h3><p>Payment amount, recorded time, and status in sample data.</p></div><span className="mini-count">{relatedPayments.length}</span></div>{relatedPayments.length ? <div className="related-payment-list">{relatedPayments.map((payment) => <div className="related-payment" key={payment.id}><span className="history-icon"><CreditCard size={15}/></span><span className="history-copy"><strong>{payment.id} · {payment.method}</strong><small>{dateTime(payment.paidAt)}{payment.reference ? ` · ${payment.reference}` : ''}</small></span><span className="history-total"><strong>{currency(payment.amount)}</strong><Badge status={payment.status}/></span></div>)}</div> : <div className="inline-empty">No payment records are available in this sample.</div>}<div className="payment-total"><span>Paid to date</span><strong>{currency(paid)}</strong><span>Remaining <b>{currency(Math.max(0, getOrderAmount(order) - paid))}</b></span></div><div className="detail-note"><ShieldCheck size={15}/> Order, buyer, supplier, and payment links are sample view data; schema mapping awaits database documentation.</div></Dialog>
}
function TransactionDialog({ transaction, buyers = [], suppliers = [], onClose }) {
  const buyer = buyers.find((item) => item.id === transaction.buyerId)
  const supplier = suppliers.find((item) => item.id === transaction.supplierId)
  const orderAmount = transaction.orderAmount ?? (transaction.quantity * transaction.unitPrice)
  const balance = transaction.orderStatus === 'Cancelled' ? 0 : Math.max(0, orderAmount - (transaction.amount || 0))
  return <Dialog title={transaction.transactionId} eyebrow="WHOLESALE TRANSACTION DETAILS" onClose={onClose}>
    <div className="order-detail-banner">
      <span className="dialog-icon"><CreditCard size={18}/></span>
      <span><strong>{transaction.productName}</strong><small>{transaction.productSku} · Order {transaction.orderId}</small></span>
      <Badge status={transaction.status}/>
    </div>
    <div className="detail-grid">
      <Detail label="Transaction ID" value={transaction.transactionId}/>
      <Detail label="Payment ID" value={transaction.id}/>
      <Detail label="Order ID" value={transaction.orderId}/>
      <Detail label="Order status" value={transaction.orderStatus}/>
      <Detail label="Order date" value={dateTime(transaction.orderDate)}/>
      <Detail label="Payment date" value={dateTime(transaction.paidAt)}/>
      <Detail label="Business customer" value={`${transaction.buyerName} (${transaction.buyerId})`}/>
      <Detail label="Buyer contact" value={buyer?.contact}/>
      <Detail label="Buyer email" value={buyer?.email}/>
      <Detail label="Buyer phone" value={buyer?.phone}/>
      <Detail label="Supplier" value={`${transaction.supplierName} (${transaction.supplierId})`}/>
      <Detail label="Supplier contact" value={supplier?.contact}/>
      <Detail label="Supplier email" value={supplier?.email}/>
      <Detail label="Supplier phone" value={supplier?.phone}/>
      <Detail label="Product" value={`${transaction.productName} · ${transaction.productSku}`}/>
      <Detail label="Category" value={transaction.productCategory}/>
      <Detail label="Quantity" value={`${transaction.quantity} units`}/>
      <Detail label="Unit price" value={currency(transaction.unitPrice)}/>
      <Detail label="Payment method" value={transaction.method || 'Not recorded'}/>
      <Detail label="Payment reference" value={transaction.reference || 'Not recorded'}/>
    </div>
    <div className="pricing-breakdown">
      <span>{transaction.quantity} × {currency(transaction.unitPrice)}</span>
      <strong>{currency(orderAmount)}</strong>
    </div>
    <div className="payment-total">
      <span>Paid to date</span>
      <strong>{currency(transaction.amount || 0)}</strong>
      <span>Remaining <b>{currency(balance)}</b></span>
    </div>
    <div className="detail-note"><ShieldCheck size={15}/> {transaction.orderStatus === 'Cancelled' ? 'This order is cancelled, so the remaining balance is shown as TZS 0. ' : ''}Linked transaction, customer, supplier, and payment details are illustrative frontend sample data.</div>
  </Dialog>
}
function Dialog({ title, eyebrow, onClose, onBack, children }) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="dialog wholesale-dialog" role="dialog" aria-modal="true" aria-labelledby="wh-dialog-title"><div className="dialog-heading"><span className="dialog-icon"><ClipboardList size={18}/></span><div><p className="eyebrow">{eyebrow}</p><h2 id="wh-dialog-title">{title}</h2></div>{onBack && <button className="dialog-back" onClick={onBack}>Back to customer</button>}<button className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={18}/></button></div>{children}<div className="dialog-actions"><button className="button-quiet" onClick={onClose}>Close</button></div></section></div>
}
function Detail({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value || 'Not available in sample'}</strong></div>
}
