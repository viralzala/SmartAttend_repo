import api from './client'
export function getToday(){ return api.get('/api/Dashboard/today').then(r=>r.data) }
