import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { CheckCircle2, Pencil, Trash2, XCircle } from 'lucide-react'
import { apiErrorMessage, deleteTrip, fetchTrips, patchTrip } from '../services/api'
import { BusyButton } from '../components/BusyButton'
import { menuItemClass, RowMenu } from '../components/RowMenu'
import {
  Badge,
  Banner,
  EmptyState,
  Field,
  FilterChip,
  LoadingRow,
  Modal,
  PageHeader,
  TableShell,
  btnGhost,
  btnPrimary,
  fieldClass,
  thClass,
  trClass,
} from '../components/ui'
import type { Trip } from '../types'

const statusLabel: Record<string, string> = {
  active: 'Faol',
  closed: 'Yopilgan',
  completed: 'Yakunlangan',
}

export function TripsPage() {
  const [status, setStatus] = useState<string>('')
  const [message, setMessage] = useState<string | null>(null)
  const [editTrip, setEditTrip] = useState<Trip | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-trips', status],
    queryFn: () => fetchTrips({ status: status || undefined, limit: 200 }),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, next }: { id: string; next: 'closed' | 'completed' }) =>
      patchTrip(id, { status: next, availableSeats: 0 }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin-trips'] }),
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  const removeMut = useMutation({
    mutationFn: deleteTrip,
    onSuccess: () => {
      setMessage('E’lon o‘chirildi')
      void queryClient.invalidateQueries({ queryKey: ['admin-trips'] })
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  const statusTone = (s: string) =>
    s === 'active' ? 'green' : s === 'completed' ? 'blue' : 'slate'

  return (
    <div>
      <PageHeader
        title="Haydovchi e’lonlari"
        description="Marshrut, jo‘nash vaqti, joylar va holatni boshqaring."
      />
      {message ? <Banner>{message}</Banner> : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {['', 'active', 'closed', 'completed'].map((s) => (
          <FilterChip key={s || 'all'} active={status === s} onClick={() => setStatus(s)}>
            {s ? statusLabel[s] : 'Hammasi'}
          </FilterChip>
        ))}
      </div>

      <TableShell>
        <table className="min-w-[980px] w-full text-left text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              <th className={thClass()}>Marshrut</th>
              <th className={thClass()}>Sana</th>
              <th className={thClass()}>E’lon vaqti</th>
              <th className={thClass()}>Haydovchi</th>
              <th className={thClass()}>Holat</th>
              <th className={`${thClass()} text-right`}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <LoadingRow cols={6} />
            ) : (
              data?.items.map((t) => (
                <tr key={t.id} className={trClass()}>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {t.from} → {t.to}
                    <div className="text-xs font-normal text-slate-500">
                      {t.pickupAddress} · {t.availableSeats} joy ·{' '}
                      {(Number(t.pricePerSeat) || 0).toLocaleString('uz-UZ')} so‘m
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    {t.departureDate} {t.departureTime}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                    {t.createdAt ? new Date(t.createdAt).toLocaleString('uz-UZ') : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium">{t.driver.name}</div>
                    <div className="text-xs text-slate-500">{t.driver.phone}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={statusTone(t.status)}>{statusLabel[t.status] ?? t.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <RowMenu>
                      <button type="button" className={menuItemClass()} onClick={() => setEditTrip(t)}>
                        <Pencil className="h-4 w-4" /> Tahrirlash
                      </button>
                      {t.status === 'active' ? (
                        <>
                          <button
                            type="button"
                            className={menuItemClass()}
                            onClick={() => updateMut.mutate({ id: t.id, next: 'closed' })}
                          >
                            <XCircle className="h-4 w-4" /> Yopish
                          </button>
                          <button
                            type="button"
                            className={menuItemClass()}
                            onClick={() => updateMut.mutate({ id: t.id, next: 'completed' })}
                          >
                            <CheckCircle2 className="h-4 w-4" /> Yakunlash
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        className={menuItemClass(true)}
                        onClick={() => {
                          if (confirm('E’lonni butunlay o‘chirish?')) removeMut.mutate(t.id)
                        }}
                      >
                        <Trash2 className="h-4 w-4" /> O‘chirish
                      </button>
                    </RowMenu>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {!isLoading && data?.items.length === 0 ? (
          <EmptyState title="E’lon yo‘q" hint="Filterni o‘zgartirib ko‘ring." />
        ) : null}
      </TableShell>

      {editTrip ? (
        <TripEditModal
          trip={editTrip}
          onClose={() => setEditTrip(null)}
          onSaved={() => {
            setMessage('E’lon saqlandi')
            void queryClient.invalidateQueries({ queryKey: ['admin-trips'] })
            setEditTrip(null)
          }}
          onError={setMessage}
        />
      ) : null}
    </div>
  )
}

function TripEditModal({
  trip,
  onClose,
  onSaved,
  onError,
}: {
  trip: Trip
  onClose: () => void
  onSaved: () => void
  onError: (msg: string) => void
}) {
  const [from, setFrom] = useState(trip.from)
  const [to, setTo] = useState(trip.to)
  const [departureDate, setDepartureDate] = useState(trip.departureDate)
  const [departureTime, setDepartureTime] = useState(trip.departureTime)
  const [pickupAddress, setPickupAddress] = useState(trip.pickupAddress)
  const [availableSeats, setAvailableSeats] = useState(String(trip.availableSeats))
  const [pricePerSeat, setPricePerSeat] = useState(String(trip.pricePerSeat))
  const [status, setStatus] = useState(trip.status)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await patchTrip(trip.id, {
        from,
        to,
        departureDate,
        departureTime,
        pickupAddress,
        availableSeats: Number(availableSeats),
        pricePerSeat: Number(pricePerSeat),
        status: status as 'active' | 'closed' | 'completed',
      })
      onSaved()
    } catch (e) {
      onError(apiErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="E’lonni tahrirlash"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={`${btnGhost} flex-1`} onClick={onClose}>
            Bekor
          </button>
          <BusyButton loading={saving} className={`${btnPrimary} flex-1`} onClick={() => void save()}>
            Saqlash
          </BusyButton>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Qayerdan" value={from} onChange={setFrom} />
        <Field label="Qayerga" value={to} onChange={setTo} />
        <Field label="Sana" value={departureDate} onChange={setDepartureDate} />
        <Field label="Jo‘nash vaqti" value={departureTime} onChange={setDepartureTime} />
        <Field label="Olish manzili" value={pickupAddress} onChange={setPickupAddress} />
        <Field label="Bo‘sh joylar" value={availableSeats} onChange={setAvailableSeats} />
        <Field label="Narx" value={pricePerSeat} onChange={setPricePerSeat} />
        <label className="block text-xs font-semibold text-slate-600">Holat</label>
        <select className={fieldClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Faol</option>
          <option value="closed">Yopilgan</option>
          <option value="completed">Yakunlangan</option>
        </select>
      </div>
    </Modal>
  )
}
