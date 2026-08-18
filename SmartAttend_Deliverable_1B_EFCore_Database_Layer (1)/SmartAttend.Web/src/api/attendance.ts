import api from './client'

export type AttendanceEventType = 'CheckIn' | 'CheckOut' | 'BreakIn' | 'BreakOut'
export type AttendanceMethod = 'FaceLiveness' | 'Face' | 'Gps' | 'Manual' | 'Kiosk'
export type VerificationResult = 'Pending' | 'Success' | 'Failed' | 'Rejected' | 'Review'

export interface AttendanceEventDto {
  id: string
  employeeId: string
  eventType: AttendanceEventType
  eventTimeUtc: string
  eventTimeLocal: string
  attendanceMethod: AttendanceMethod
  result: VerificationResult
  failureReason?: string
  offlineEvent: boolean
  locationId?: string
  geofenceId?: string
  latitude?: number
  longitude?: number
  gpsAccuracyMeters?: number
  faceMatchScore?: number
  livenessScore?: number
  riskScore?: number
  deviceId?: string
}

export interface AttendanceResponse {
  items: AttendanceEventDto[]
  page: number
  pageSize: number
  total: number
}

export function getToday(page = 1, pageSize = 20): Promise<AttendanceResponse> {
  return api.get(`/api/Attendance/today?page=${page}&pageSize=${pageSize}`).then(r => r.data as AttendanceResponse)
}
