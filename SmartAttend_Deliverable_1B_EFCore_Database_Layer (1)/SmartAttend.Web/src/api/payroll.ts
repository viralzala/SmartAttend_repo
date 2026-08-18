import api from './client'
export const getSummary = ()=> api.get('/api/Payroll/summary').then(r=>r.data)
