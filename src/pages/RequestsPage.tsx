import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { apiErrorMessage, deleteRequest, fetchRequests, patchRequest } from '../services/api'
import { BusyButton } from '../components/BusyButton'
import { menuItemClass, RowMenu } from '../components/RowMenu'
import {
  Banner,
  EmptyState,
  Field,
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
import type { PassengerRequestRow } from '../types'

export function RequestsPage() {
  const queryClient = useQueryClient()
  const [edit, setEdit] = useState<PassengerRequestRow | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const { data, isLoading } = useQuery({
    queryKey: ['admin-requests'],
    queryFn: fetchRequests,
  })

  const removeMut = useMutation({
    mutationFn: deleteRequest,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin-requests'] }),
  })

  return (
    <div>
      <PageHeader
        title="Yo‘lovchi talablari"
        description="Lokatsiya, narx va holatni boshqaring."
      />
      {message ? <Banner>{message}</Banner> : null}

      <div className="mt-6 grid gap-4 lg:hidden">
        {data?.items.map((r) => (
          <article key={r.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold">
                {r.from} → {r.to}
              </p>
              <RowMenu>
                <button type="button" className={menuItemClass()} onClick={() => setEdit(r)}>
                  <Pencil className="h-4 w-4" /> Tahrirlash
                </button>
                <button
                  type="button"
                  className={menuItemClass(true)}
                  onClick={() => {
                    if (confirm('Talabni o‘chirish?')) removeMut.mutate(r.id)
                  }}
                >
                  <Trash2 className="h-4 w-4" /> O‘chirish
                </button>
              </RowMenu>
            </div>
            <p className="text-sm text-slate-500">
              {r.userFullName} · {r.date} · {r.preferredTime}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {r.locationText || (r.locationLat != null ? `${r.locationLat}, ${r.locationLng}` : 'Lokatsiya yo‘q')}
            </p>
            <p className="mt-2 text-sm">
              {r.passengerCount} kishi · {(Number(r.offeredPrice) || 0).toLocaleString('uz-UZ')} so‘m
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 hidden lg:block">
      <TableShell>
        <table className="min-w-full w-full text-left text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              <th className={thClass()}>Marshrut</th>
              <th className={thClass()}>Foydalanuvchi</th>
              <th className={thClass()}>Sana</th>
              <th className={thClass()}>Lokatsiya</th>
              <th className={thClass()}>Narx</th>
              <th className={`${thClass()} text-right`}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <LoadingRow cols={6} />
            ) : (
              data?.items.map((r) => (
                <tr key={r.id} className={trClass()}>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {r.from} → {r.to}
                    <div className="text-xs font-normal text-slate-500">{r.passengerCount} kishi</div>
                  </td>
                  <td className="px-4 py-3.5">
                    {r.userFullName}
                    <div className="text-xs text-slate-500">{r.phone}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    {r.date} {r.preferredTime}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {r.locationText ||
                      (r.locationLat != null ? `${r.locationLat}, ${r.locationLng}` : '—')}
                  </td>
                  <td className="px-4 py-3.5">
                    {(Number(r.offeredPrice) || 0).toLocaleString('uz-UZ')}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <RowMenu>
                      <button type="button" className={menuItemClass()} onClick={() => setEdit(r)}>
                        <Pencil className="h-4 w-4" /> Tahrirlash
                      </button>
                      <button
                        type="button"
                        className={menuItemClass(true)}
                        onClick={() => {
                          if (confirm('O‘chirish?')) removeMut.mutate(r.id)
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
          <EmptyState title="Talab yo‘q" />
        ) : null}
      </TableShell>
      </div>

      {edit ? (
        <RequestEditModal
          row={edit}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setMessage('Saqlandi')
            void queryClient.invalidateQueries({ queryKey: ['admin-requests'] })
            setEdit(null)
          }}
          onError={setMessage}
        />
      ) : null}
    </div>
  )
}

function RequestEditModal({
  row,
  onClose,
  onSaved,
  onError,
}: {
  row: PassengerRequestRow
  onClose: () => void
  onSaved: () => void
  onError: (msg: string) => void
}) {
  const [from, setFrom] = useState(row.from)
  const [to, setTo] = useState(row.to)
  const [date, setDate] = useState(row.date)
  const [preferredTime, setPreferredTime] = useState(row.preferredTime)
  const [passengerCount, setPassengerCount] = useState(String(row.passengerCount))
  const [offeredPrice, setOfferedPrice] = useState(String(row.offeredPrice))
  const [phone, setPhone] = useState(row.phone)
  const [note, setNote] = useState(row.note ?? '')
  const [locationText, setLocationText] = useState(row.locationText ?? '')
  const [status, setStatus] = useState(row.status ?? 'active')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await patchRequest(row.id, {
        from,
        to,
        date,
        preferredTime,
        passengerCount: Number(passengerCount),
        offeredPrice: Number(offeredPrice),
        phone,
        note,
        locationText,
        status: status as 'active' | 'completed' | 'found' | 'closed',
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
      title="Talabni tahrirlash"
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
        <Field label="Sana" value={date} onChange={setDate} />
        <Field label="Vaqt" value={preferredTime} onChange={setPreferredTime} />
        <Field label="Yo‘lovchi soni" value={passengerCount} onChange={setPassengerCount} />
        <Field label="Narx" value={offeredPrice} onChange={setOfferedPrice} />
        <Field label="Telefon" value={phone} onChange={setPhone} />
        <Field label="Manzil / lokatsiya matni" value={locationText} onChange={setLocationText} />
        <Field label="Izoh" value={note} onChange={setNote} />
        <label className="block text-xs font-semibold text-slate-600">Holat</label>
        <select className={fieldClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Faol</option>
          <option value="completed">Yakunlangan</option>
        </select>
      </div>
    </Modal>
  )
}
