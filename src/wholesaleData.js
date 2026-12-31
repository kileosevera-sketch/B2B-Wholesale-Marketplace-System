// Frontend-only demo view models. These do not describe verified MySQL columns.
export const sampleBuyers = [
  { id: 'BUY-1001', name: 'Mlimani Wholesale', contact: 'Asha Mollel', email: 'asha@mlimani.example', phone: '+255 712 400 101', location: 'Dar es Salaam', registeredAt: '2024-08-12', status: 'Active' },
  { id: 'BUY-1002', name: 'Sunrise Grocers', contact: 'Neema Peter', email: 'orders@sunrise.example', phone: '+255 754 201 104', location: 'Arusha', registeredAt: '2024-10-03', status: 'Active' },
  { id: 'BUY-1003', name: 'City Mart Ltd', contact: 'Baraka Joseph', email: 'procurement@citymart.example', phone: '+255 689 330 210', location: 'Dodoma', registeredAt: '2025-01-22', status: 'Active' },
  { id: 'BUY-1004', name: 'Eastgate Traders', contact: 'Rehema Ally', email: 'trade@eastgate.example', phone: '+255 713 785 204', location: 'Morogoro', registeredAt: '2025-02-18', status: 'Active' },
  { id: 'BUY-1005', name: 'Kariakoo Supplies', contact: 'Hamisi Selemani', email: 'sales@kariakoo.example', phone: '+255 762 009 808', location: 'Dar es Salaam', registeredAt: '2025-04-04', status: 'Active' },
]

export const sampleSuppliers = [
  { id: 'SUP-0201', name: 'Kilimanjaro Foods Ltd', contact: 'Juma Kweka', email: 'wholesale@kilimanjaro.example', phone: '+255 755 400 201', location: 'Moshi', products: 1, status: 'Active' },
  { id: 'SUP-0202', name: 'Coastal Grain & Oil', contact: 'Fatma Said', email: 'orders@coastal.example', phone: '+255 713 600 202', location: 'Dar es Salaam', products: 1, status: 'Active' },
  { id: 'SUP-0203', name: 'Lake Zone Staples', contact: 'Daniel Mushi', email: 'sales@lakezone.example', phone: '+255 784 300 203', location: 'Mwanza', products: 1, status: 'Active' },
  { id: 'SUP-0204', name: 'Savanna Mills', contact: 'Grace Nyerere', email: 'trade@savannamills.example', phone: '+255 689 100 204', location: 'Dodoma', products: 2, status: 'Active' },
]

export const sampleProducts = [
  { id: 'STK-3001', name: 'Sugar 50kg', sku: 'SUG-50', category: 'Staples', unitPrice: 76000, price: 76000, stock: 5, status: 'Low stock', supplierId: 'SUP-0201', supplierName: 'Kilimanjaro Foods Ltd' },
  { id: 'STK-3002', name: 'Cooking Oil 20L', sku: 'OIL-20', category: 'Pantry', unitPrice: 70000, price: 70000, stock: 8, status: 'Low stock', supplierId: 'SUP-0202', supplierName: 'Coastal Grain & Oil' },
  { id: 'STK-3003', name: 'Rice 25kg', sku: 'RICE-25', category: 'Staples', unitPrice: 75000, price: 75000, stock: 12, status: 'Low stock', supplierId: 'SUP-0203', supplierName: 'Lake Zone Staples' },
  { id: 'STK-3004', name: 'Maize Flour 25kg', sku: 'MAIZE-25', category: 'Staples', unitPrice: 75000, price: 75000, stock: 18, status: 'Low stock', supplierId: 'SUP-0204', supplierName: 'Savanna Mills' },
  { id: 'STK-3005', name: 'Wheat Flour 25kg', sku: 'WHEAT-25', category: 'Staples', unitPrice: 80000, price: 80000, stock: 25, status: 'Low stock', supplierId: 'SUP-0204', supplierName: 'Savanna Mills' },
]

export const sampleWholesaleOrders = [
  { id: 'WH-001', buyerId: 'BUY-1001', buyerName: 'Mlimani Wholesale', buyer: 'Mlimani Wholesale', supplierId: 'SUP-0203', supplierName: 'Lake Zone Staples', productId: 'STK-3003', productName: 'Rice 25kg', product: 'Rice 25kg', productSku: 'RICE-25', productCategory: 'Staples', quantity: 10, items: 10, unitPrice: 75000, total: 750000, orderDate: '2025-12-31T09:32:00+03:00', date: '31 Dec 2025', status: 'Delivered' },
  { id: 'WH-002', buyerId: 'BUY-1002', buyerName: 'Sunrise Grocers', buyer: 'Sunrise Grocers', supplierId: 'SUP-0201', supplierName: 'Kilimanjaro Foods Ltd', productId: 'STK-3001', productName: 'Sugar 50kg', product: 'Sugar 50kg', productSku: 'SUG-50', productCategory: 'Staples', quantity: 5, items: 5, unitPrice: 76000, total: 380000, orderDate: '2025-12-30T14:15:00+03:00', date: '30 Dec 2025', status: 'Pending' },
  { id: 'WH-003', buyerId: 'BUY-1003', buyerName: 'City Mart Ltd', buyer: 'City Mart Ltd', supplierId: 'SUP-0202', supplierName: 'Coastal Grain & Oil', productId: 'STK-3002', productName: 'Cooking Oil 20L', product: 'Cooking Oil 20L', productSku: 'OIL-20', productCategory: 'Pantry', quantity: 8, items: 8, unitPrice: 70000, total: 560000, orderDate: '2025-12-29T11:05:00+03:00', date: '29 Dec 2025', status: 'Processing' },
  { id: 'WH-004', buyerId: 'BUY-1004', buyerName: 'Eastgate Traders', buyer: 'Eastgate Traders', supplierId: 'SUP-0204', supplierName: 'Savanna Mills', productId: 'STK-3004', productName: 'Maize Flour 25kg', product: 'Maize Flour 25kg', productSku: 'MAIZE-25', productCategory: 'Staples', quantity: 12, items: 12, unitPrice: 75000, total: 900000, orderDate: '2025-12-28T16:40:00+03:00', date: '28 Dec 2025', status: 'Cancelled' },
  { id: 'WH-005', buyerId: 'BUY-1005', buyerName: 'Kariakoo Supplies', buyer: 'Kariakoo Supplies', supplierId: 'SUP-0204', supplierName: 'Savanna Mills', productId: 'STK-3005', productName: 'Wheat Flour 25kg', product: 'Wheat Flour 25kg', productSku: 'WHEAT-25', productCategory: 'Staples', quantity: 6, items: 6, unitPrice: 80000, total: 480000, orderDate: '2025-12-27T13:20:00+03:00', date: '27 Dec 2025', status: 'Delivered' },
  { id: 'WH-006', buyerId: 'BUY-1001', buyerName: 'Mlimani Wholesale', buyer: 'Mlimani Wholesale', supplierId: 'SUP-0201', supplierName: 'Kilimanjaro Foods Ltd', productId: 'STK-3001', productName: 'Sugar 50kg', product: 'Sugar 50kg', productSku: 'SUG-50', productCategory: 'Staples', quantity: 4, items: 4, unitPrice: 76000, total: 304000, orderDate: '2025-12-26T10:10:00+03:00', date: '26 Dec 2025', status: 'Shipped' },
  { id: 'WH-007', buyerId: 'BUY-1002', buyerName: 'Sunrise Grocers', buyer: 'Sunrise Grocers', supplierId: 'SUP-0203', supplierName: 'Lake Zone Staples', productId: 'STK-3003', productName: 'Rice 25kg', product: 'Rice 25kg', productSku: 'RICE-25', productCategory: 'Staples', quantity: 7, items: 7, unitPrice: 75000, total: 525000, orderDate: '2025-12-24T08:50:00+03:00', date: '24 Dec 2025', status: 'Delivered' },
  { id: 'WH-008', buyerId: 'BUY-1003', buyerName: 'City Mart Ltd', buyer: 'City Mart Ltd', supplierId: 'SUP-0202', supplierName: 'Coastal Grain & Oil', productId: 'STK-3002', productName: 'Cooking Oil 20L', product: 'Cooking Oil 20L', productSku: 'OIL-20', productCategory: 'Pantry', quantity: 3, items: 3, unitPrice: 70000, total: 210000, orderDate: '2025-12-22T12:25:00+03:00', date: '22 Dec 2025', status: 'Delivered' },
]

export const samplePayments = [
  { id: 'PAY-001', orderId: 'WH-001', order: 'WH-001', buyer: 'Mlimani Wholesale', date: '31 Dec 2025', amount: 750000, paidAt: '2025-12-31T10:06:00+03:00', status: 'Paid', method: 'Bank transfer', reference: 'DEMO-TRX-001' },
  { id: 'PAY-002', orderId: 'WH-002', order: 'WH-002', buyer: 'Sunrise Grocers', date: '30 Dec 2025', amount: 0, paidAt: null, status: 'Pending', method: 'Not recorded', reference: null },
  { id: 'PAY-003', orderId: 'WH-003', order: 'WH-003', buyer: 'City Mart Ltd', date: '29 Dec 2025', amount: 560000, paidAt: '2025-12-29T12:14:00+03:00', status: 'Paid', method: 'Mobile money', reference: 'DEMO-TRX-003' },
  { id: 'PAY-004', orderId: 'WH-004', order: 'WH-004', buyer: 'Eastgate Traders', date: '28 Dec 2025', amount: 0, paidAt: null, status: 'Unpaid', method: 'Not recorded', reference: null },
  { id: 'PAY-005', orderId: 'WH-005', order: 'WH-005', buyer: 'Kariakoo Supplies', date: '27 Dec 2025', amount: 240000, paidAt: '2025-12-27T14:03:00+03:00', status: 'Partial', method: 'Bank transfer', reference: 'DEMO-TRX-005' },
  { id: 'PAY-006', orderId: 'WH-006', order: 'WH-006', buyer: 'Mlimani Wholesale', date: '26 Dec 2025', amount: 304000, paidAt: '2025-12-26T11:24:00+03:00', status: 'Paid', method: 'Mobile money', reference: 'DEMO-TRX-006' },
  { id: 'PAY-007', orderId: 'WH-007', order: 'WH-007', buyer: 'Sunrise Grocers', date: '24 Dec 2025', amount: 525000, paidAt: '2025-12-24T10:11:00+03:00', status: 'Paid', method: 'Bank transfer', reference: 'DEMO-TRX-007' },
  { id: 'PAY-008', orderId: 'WH-008', order: 'WH-008', buyer: 'City Mart Ltd', date: '22 Dec 2025', amount: 210000, paidAt: '2025-12-22T13:10:00+03:00', status: 'Paid', method: 'Mobile money', reference: 'DEMO-TRX-008' },
]

export const getOrderAmount = (order) => order.quantity * order.unitPrice
export const sampleTransactions = samplePayments.map((payment) => {
  const order = sampleWholesaleOrders.find((item) => item.id === payment.orderId)
  return {
    ...payment,
    transactionId: `TX-${payment.id.slice(-3)}`,
    orderId: order.id,
    buyerId: order.buyerId,
    buyerName: order.buyerName,
    supplierId: order.supplierId,
    supplierName: order.supplierName,
    productId: order.productId,
    productName: order.productName,
    productSku: order.productSku,
    productCategory: order.productCategory,
    quantity: order.quantity,
    unitPrice: order.unitPrice,
    orderAmount: getOrderAmount(order),
    orderDate: order.orderDate,
    orderStatus: order.status,
  }
})

export const sampleBusinessCustomers = sampleBuyers.map((buyer) => {
  const orders = sampleWholesaleOrders.filter((order) => order.buyerId === buyer.id)
  const completedOrders = orders.filter((order) => order.status !== 'Cancelled')
  return {
    ...buyer,
    orderCount: orders.length,
    totalQuantity: completedOrders.reduce((total, order) => total + order.quantity, 0),
    totalPurchaseValue: completedOrders.reduce((total, order) => total + getOrderAmount(order), 0),
    latestOrderDate: orders.map((order) => order.orderDate).sort().at(-1) || null,
  }
})
