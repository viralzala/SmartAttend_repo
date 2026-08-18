import api from './client'
export const getDevices = ()=> api.get('/api/Devices').then(r=>r.data)
