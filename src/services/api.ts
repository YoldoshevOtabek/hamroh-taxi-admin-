import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import type {
  AdminUser,
  FeedbackKind,
  FeedbackRow,
  FeedbackStatus,
  Overview,
  PassengerRequestRow,
  PopularRouteAdmin,
  PublishWindow,
  Trip,
} from '../types'

const RENDER_API = 'https://taxi-backend-fyl1.onrender.com/api/v1'

function apiBaseUrl(): string {
  // Vercel production: same-origin `/api` (vercel.json proxy) — CORS preflight yo‘q.
  if (import.meta.env.PROD) return '/api/v1'
  const fromEnv = import.meta.env.VITE_API_BASE_URL?.trim()
  if (fromEnv) return fromEnv
  return RENDER_API
}

export const api = axios.create({
  baseURL: apiBaseUrl(),
  timeout: 60_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const status = error.response?.status
    const hadToken = Boolean(useAuthStore.getState().token)
    if (status === 401 && hadToken && !error.config?.url?.includes('/admin/login')) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  },
)

export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response)
      return 'Render backendga ulanmadi (https://taxi-backend-fyl1.onrender.com — cold start 30–60 s)'
    const data = err.response.data as { error?: string } | undefined
    if (typeof data?.error === 'string') return data.error
    return `Xatolik ${err.response.status}`
  }
  return 'Noma’lum xatolik'
}

export async function login(username: string, password: string): Promise<string> {
  const { data } = await api.post<{ token: string }>('/admin/login', { username, password })
  return data.token
}

export async function fetchOverview(): Promise<Overview> {
  const { data } = await api.get<Overview>('/admin/overview')
  return data
}

export async function fetchUsers(params: {
  role?: string
  search?: string
  limit?: number
  offset?: number
}): Promise<{ items: AdminUser[] }> {
  const { data } = await api.get<{ items: AdminUser[] }>('/admin/users', { params })
  return data
}

export async function patchUser(
  id: string,
  body: Partial<{
    fullName: string
    phone: string
    role: 'driver' | 'passenger' | null
    isBlocked: boolean
    canPublish: boolean
    carModel: string
    carColor: string
    plateNumber: string
    driverModeEnabled: boolean
  }>,
): Promise<AdminUser> {
  const { data } = await api.patch<{ user: AdminUser }>(`/admin/users/${id}`, body)
  return data.user
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/admin/users/${id}`)
}

export async function resetUserPublish(id: string): Promise<{
  ok: boolean
  publish?: PublishWindow & { canPublish?: boolean }
}> {
  const { data } = await api.post<{
    ok: boolean
    publish?: PublishWindow & { canPublish?: boolean }
  }>(`/admin/users/${id}/reset-publish`)
  return data
}

export async function grantUserPublishBonus(id: string): Promise<void> {
  await api.post(`/admin/users/${id}/grant-publish-bonus`)
}

export async function fetchTrips(params?: {
  status?: string
  limit?: number
}): Promise<{ items: Trip[] }> {
  const { data } = await api.get<{ items: Trip[] }>('/admin/trips', { params })
  return data
}

export async function patchTrip(
  id: string,
  body: {
    status?: 'active' | 'closed' | 'completed'
    availableSeats?: number
    totalSeats?: number
    pricePerSeat?: number
    pickupAddress?: string
    departureDate?: string
    departureTime?: string
    from?: string
    to?: string
    routeId?: string
    note?: string
  },
): Promise<Trip> {
  const { data } = await api.patch<{ trip: Trip }>(`/admin/trips/${id}`, body)
  return data.trip
}

export async function deleteTrip(id: string): Promise<void> {
  await api.delete(`/admin/trips/${id}`)
}

export async function fetchRequests(): Promise<{ items: PassengerRequestRow[] }> {
  const { data } = await api.get<{ items: PassengerRequestRow[] }>('/admin/passenger-requests')
  return data
}

export async function deleteRequest(id: string): Promise<void> {
  await api.delete(`/admin/passenger-requests/${id}`)
}

export async function patchRequest(
  id: string,
  body: Partial<{
    from: string
    to: string
    date: string
    passengerCount: number
    preferredTime: string
    offeredPrice: number
    phone: string
    note: string
    status: 'active' | 'completed' | 'found' | 'closed'
    locationType: 'telegram' | 'manual'
    locationText: string
    locationLat: number
    locationLng: number
  }>,
): Promise<void> {
  await api.patch(`/admin/passenger-requests/${id}`, body)
}

export async function fetchAdminPopularRoutes(): Promise<{ items: PopularRouteAdmin[] }> {
  const { data } = await api.get<{ items: PopularRouteAdmin[] }>('/admin/popular-routes')
  return data
}

export async function createPopularRoute(form: FormData): Promise<PopularRouteAdmin> {
  const { data } = await api.post<{ item: PopularRouteAdmin }>('/admin/popular-routes', form)
  return data.item
}

export async function updatePopularRoute(id: string, form: FormData): Promise<PopularRouteAdmin> {
  const { data } = await api.patch<{ item: PopularRouteAdmin }>(`/admin/popular-routes/${id}`, form)
  return data.item
}

export async function deletePopularRoute(id: string): Promise<void> {
  await api.delete(`/admin/popular-routes/${id}`)
}

export async function fetchFeedback(params?: {
  kind?: FeedbackKind
  status?: FeedbackStatus
}): Promise<{ items: FeedbackRow[] }> {
  const { data } = await api.get<{ items: FeedbackRow[] }>('/admin/feedback', { params })
  return data
}

export async function patchFeedback(id: string, status: FeedbackStatus): Promise<void> {
  await api.patch(`/admin/feedback/${id}`, { status })
}

export async function deleteFeedback(id: string): Promise<void> {
  await api.delete(`/admin/feedback/${id}`)
}