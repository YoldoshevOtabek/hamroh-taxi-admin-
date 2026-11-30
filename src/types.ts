export interface Overview {
  users: { drivers: number; passengers: number }
  tripsActive: number
  passengerRequests: number
  feedback?: number
}

export type FeedbackKind = 'talab' | 'taklif'
export type FeedbackStatus = 'new' | 'read' | 'done'

export interface FeedbackRow {
  id: string
  userId: string
  userFullName: string
  userRole: string | null
  userPhone: string | null
  kind: FeedbackKind
  message: string
  status: FeedbackStatus
  createdAt: string
}

export interface PublishWindow {
  used: number
  limit: number
  remaining: number
  allowed: boolean
  bonus?: number
  bonusExpiresAt?: string | null
}

export interface AdminUser {
  id: string
  telegramId: string | null
  role: 'driver' | 'passenger' | string | null
  fullName: string
  phone: string
  avatarUrl: string | null
  isBlocked: boolean
  canPublish: boolean
  publishWindow: PublishWindow
  createdAt: string
  updatedAt: string
  driver: {
    carModel: string
    carColor: string
    plateNumber: string
    driverModeEnabled: boolean
    canPublish: boolean
  } | null
}

export interface Trip {
  id: string
  driverId: string
  routeId: string
  from: string
  to: string
  departureDate: string
  departureTime: string
  pickupAddress: string
  availableSeats: number
  pricePerSeat: number
  status: string
  createdAt: string
  driver: { name: string; phone: string }
  carModel?: string
}

export interface PassengerRequestRow {
  id: string
  userId: string
  userFullName: string
  from: string
  to: string
  date: string
  passengerCount: number
  preferredTime: string
  offeredPrice: number
  phone: string
  note?: string
  createdAt: string
  status?: string
  locationType?: string | null
  locationText?: string | null
  locationLat?: number | null
  locationLng?: number | null
}

export interface PopularRouteAdmin {
  id: string
  from: string
  to: string
  title: string
  subtitle?: string
  price?: number
  imageUrl?: string | null
  sortOrder: number
}