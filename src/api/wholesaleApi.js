const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').replace(/\/$/, '')

// These are proposed frontend resource routes, not verified database table or column names.
async function getResource(resource, { filters = {}, signal } = {}) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== '' && value != null))
  const suffix = query.size ? `?${query}` : ''
  const response = await fetch(`${apiBaseUrl}/${resource}${suffix}`, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Could not load ${resource} (${response.status}).`)
  return response.json()
}

export const fetchBusinessCustomers = (options) => getResource('business-customers', options)
export const fetchWholesaleOrders = (options) => getResource('wholesale-orders', options)
export const fetchWholesaleTransactions = (options) => getResource('transactions', options)

export const fetchWholesalePageData = (resource, options) => getResource(resource, options)
