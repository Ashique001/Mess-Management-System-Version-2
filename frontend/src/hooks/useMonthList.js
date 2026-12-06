import { useState } from 'react'
import { api } from '../lib/api.js'
import { currentMonth } from '../lib/month.js'
import { useApi } from './useApi.js'

/** One month of a dated list, with the changes a CrudPage needs. */
export function useMonthList(path) {
  const [month, setMonth] = useState(currentMonth)
  const query = useApi(`${path}?month=${month}`)
  // Show the month of what was just saved, so it does not seem to disappear.
  const follow = (values) => setMonth(values.date.slice(0, 7))

  return {
    month,
    setMonth,
    query,
    add: async (values) => {
      await api.post(path, values)
      follow(values)
    },
    update: async (id, values) => {
      await api.put(`${path}/${id}`, values)
      follow(values)
    },
    remove: (id) => api.delete(`${path}/${id}`),
  }
}
