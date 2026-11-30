import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  apiErrorMessage,
  createPopularRoute,
  deletePopularRoute,
  fetchAdminPopularRoutes,
  updatePopularRoute,
} from '../services/api'
import { BusyButton } from '../components/BusyButton'
import { menuItemClass, RowMenu } from '../components/RowMenu'
import type { PopularRouteAdmin } from '../types'
import {
  Banner,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  btnGhost,
  btnPrimary,
  fieldClass,
} from '../components/ui'

const CITIES = [
  { id: 'toshkent', label: 'Toshkent' },
  { id: 'mangit', label: "Mang'it" },
  { id: 'nukus', label: 'Nukus' },
  { id: 'urganch', label: 'Urganch' },
]

export function PopularRoutesPage() {
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<string | null>(null)
  const [editing, setEditing] = useState<PopularRouteAdmin | null | 'new'>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-popular-routes'],
    queryFn: fetchAdminPopularRoutes,
  })

  const removeMut = useMutation({
    mutationFn: deletePopularRoute,
    onSuccess: () => {
      setMessage('O‘chirildi')
      void queryClient.invalidateQueries({ queryKey: ['admin-popular-routes'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader
        title="Ommabop yo‘nalishlar"
        description="Bosh sahifa karuseli — rasm, matn va tartib."
        actions={
          <button type="button" className={btnPrimary} onClick={() => setEditing('new')}>
            <Plus className="h-4 w-4" /> Qo‘shish
          </button>
        }
      />
      {message ? <Banner>{message}</Banner> : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          <p className="flex items-center gap-2 text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Yuklanmoqda…
          </p>
        ) : null}
        {data?.items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04),0_8px_24px_rgb(15_23_42/0.04)]"
          >
            {item.imageUrl ? (
              <img src={item.imageUrl} alt="" className="h-40 w-full object-cover" />
            ) : (
              <div className="flex h-40 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-600 text-xs font-medium text-white/70">
                Rasm yo‘q
              </div>
            )}
            <div className="flex items-start justify-between gap-2 p-4">
              <div>
                <p className="font-semibold text-slate-900">
                  {item.title || `${item.from} — ${item.to}`}
                </p>
                {item.subtitle ? <p className="text-xs text-slate-500">{item.subtitle}</p> : null}
                <p className="mt-1 text-xs text-slate-500">
                  {item.from} → {item.to}
                  {item.price ? ` · ${item.price.toLocaleString('uz-UZ')} so‘m` : ''}
                </p>
              </div>
              <RowMenu>
                <button type="button" className={menuItemClass()} onClick={() => setEditing(item)}>
                  <Pencil className="h-4 w-4" /> Tahrirlash
                </button>
                <button
                  type="button"
                  className={menuItemClass(true)}
                  onClick={() => {
                    if (confirm('O‘chirish?')) removeMut.mutate(item.id)
                  }}
                >
                  <Trash2 className="h-4 w-4" /> O‘chirish
                </button>
              </RowMenu>
            </div>
          </article>
        ))}
      </div>

      {!isLoading && data?.items.length === 0 ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <EmptyState title="Hali yo‘nalish qo‘shilmagan" hint="Karusel uchun birinchi marshrutni qo‘shing." />
        </div>
      ) : null}

      {editing ? (
        <RouteFormModal
          item={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setMessage('Saqlandi')
            void queryClient.invalidateQueries({ queryKey: ['admin-popular-routes'] })
            setEditing(null)
          }}
          onError={setMessage}
        />
      ) : null}
    </div>
  )
}

function RouteFormModal({
  item,
  onClose,
  onSaved,
  onError,
}: {
  item: PopularRouteAdmin | null
  onClose: () => void
  onSaved: () => void
  onError: (msg: string) => void
}) {
  const [from, setFrom] = useState(item?.from ?? 'nukus')
  const [to, setTo] = useState(item?.to ?? 'toshkent')
  const [title, setTitle] = useState(item?.title ?? '')
  const [subtitle, setSubtitle] = useState(item?.subtitle ?? '')
  const [price, setPrice] = useState(item?.price != null ? String(item.price) : '')
  const [sortOrder, setSortOrder] = useState(String(item?.sortOrder ?? 0))
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    const fd = new FormData()
    fd.append('from', from)
    fd.append('to', to)
    fd.append('title', title)
    fd.append('subtitle', subtitle)
    fd.append('price', price)
    fd.append('sortOrder', sortOrder)
    if (file) fd.append('image', file)
    try {
      if (item) await updatePopularRoute(item.id, fd)
      else await createPopularRoute(fd)
      onSaved()
    } catch (e) {
      onError(apiErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={item ? 'Yo‘nalishni tahrirlash' : 'Yangi yo‘nalish'}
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
        <label className="block text-xs font-semibold text-slate-600">Qayerdan</label>
        <select className={fieldClass} value={from} onChange={(e) => setFrom(e.target.value)}>
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <label className="block text-xs font-semibold text-slate-600">Qayerga</label>
        <select className={fieldClass} value={to} onChange={(e) => setTo(e.target.value)}>
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <Field label="Sarlavha (matn)" value={title} onChange={setTitle} />
        <Field label="Qo‘shimcha matn" value={subtitle} onChange={setSubtitle} />
        <Field label="Narx (so‘m)" value={price} onChange={setPrice} />
        <Field label="Tartib raqami" value={sortOrder} onChange={setSortOrder} />
        <label className="block text-xs font-semibold text-slate-600">Rasm</label>
        {item?.imageUrl ? (
          <img src={item.imageUrl} alt="" className="h-24 w-full rounded-xl object-cover" />
        ) : null}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>
    </Modal>
  )
}
