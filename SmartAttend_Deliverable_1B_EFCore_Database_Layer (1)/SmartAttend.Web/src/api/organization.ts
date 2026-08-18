import api from './client'
export const getBranches = ()=> api.get('/api/Organization/branches').then(r=>r.data)
export const getDepartments = ()=> api.get('/api/Organization/departments').then(r=>r.data)
export const getDesignations = ()=> api.get('/api/Organization/designations').then(r=>r.data)
