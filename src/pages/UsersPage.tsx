import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Ban, Gift, Pencil, RefreshCw, Search, Trash2, Unlock } from 'lucide-react'
import { menuItemClass, RowMenu } from '../components/RowMenu'
import {
  apiErrorMessage,
  deleteUser,
  fetchUsers,
  grantUserPublishBonus,
  patchUser,
  resetUserPublish,
} from '../services/api'
import { BusyButton } from '../components/BusyButton'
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
import type { AdminUser } from '../types'

export function UsersPage() {
  const [role, setRole] = useState<'all' | 'driver' | 'passenger'>('all')
  const [search, setSearch] = useState('')
  const [editUser, setEditUser] = useState<AdminUser | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const queryKey = useMemo(() => ['users', role, search], [role, search])

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () =>
      fetchUsers({
        role: role === 'all' ? undefined : role,
        search: search || undefined,
        limit: 100,
      }),
    staleTime: 0,
    refetchOnWindowFocus: true,
  })

  const removeMut = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      setMessage('Foydalanuvchi o‘chirildi')
      void queryClient.invalidateQueries({ queryKey: ['users'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-trips'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  const resetMut = useMutation({
    mutationFn: resetUserPublish,
    onSuccess: async (res, id) => {
      setMessage('24 soatlik e’lon limiti serverdan yangilandi (e’lonlar o‘chirilmadi)')
      if (res.publish) {
        queryClient.setQueriesData<{ items: AdminUser[] }>({ queryKey: ['users'] }, (old) => {
          if (!old) return old
          return {
            ...old,
            items: old.items.map((u) =>
              u.id === id
                ? {
                    ...u,
                    canPublish: res.publish?.canPublish ?? u.canPublish,
                    publishWindow: {
                      ...u.publishWindow,
                      used: res.publish?.used ?? 0,
                      remaining: res.publish?.remaining ?? u.publishWindow.limit,
                      allowed: res.publish?.allowed ?? true,
                      bonus: res.publish?.bonus ?? 0,
                      bonusExpiresAt: res.publish?.bonusExpiresAt ?? null,
                    },
                  }
                : u,
            ),
          }
        })
      }
      await queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  const bonusMut = useMutation({
    mutationFn: grantUserPublishBonus,
    onSuccess: () => {
      setMessage('Haydovchiga +1 e’lon imtiyozi berildi')
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  const blockMut = useMutation({
    mutationFn: ({ id, isBlocked }: { id: string; isBlocked: boolean }) =>
      patchUser(id, { isBlocked }),
    onSuccess: (_d, vars) => {
      setMessage(vars.isBlocked ? 'Taqiq qo‘yildi' : 'Taqiq olib tashlandi')
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader
        title="Foydalanuvchilar"
        description="Haydovchi va yo‘lovchilarni qidiring, bloklang va e’lon limitini boshqaring."
      />

      {message ? <Banner>{message}</Banner> : null}

      <div className="mt-6 space-y-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className={`${fieldClass} pl-10`}
            placeholder="Ism, telefon, ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'driver', 'passenger'] as const).map((r) => (
            <FilterChip key={r} active={role === r} onClick={() => setRole(r)}>
              {r === 'all' ? 'Hammasi' : r === 'driver' ? 'Haydovchi' : 'Yo‘lovchi'}
            </FilterChip>
          ))}
        </div>
      </div>

      <TableShell>
        <table className="min-w-[960px] w-full text-left text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              <th className={thClass()}>Ism</th>
              <th className={thClass()}>Rol</th>
              <th className={thClass()}>24s limit</th>
              <th className={thClass()}>E’lon ruxsati</th>
              <th className={thClass()}>Holat</th>
              <th className={`${thClass()} text-right`}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <LoadingRow cols={6} />
            ) : (
              data?.items.map((u) => (
                <tr key={u.id} className={trClass()}>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-900">{u.fullName || '—'}</div>
                    <div className="text-xs text-slate-400">{u.id}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={u.role === 'driver' ? 'green' : 'blue'}>
                      {u.role === 'driver' ? 'Haydovchi' : u.role === 'passenger' ? 'Yo‘lovchi' : '—'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {u.role === 'driver' ? (
                      <span className="font-mono text-xs text-slate-700">
                        {u.publishWindow.used}/{u.publishWindow.limit}
                        {u.publishWindow.bonus
                          ? ` · +${u.publishWindow.bonus} imtiyoz`
                          : ''}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {u.role === 'driver' ? (
                      u.canPublish ? (
                        <Badge tone="green">Ruxsat bor</Badge>
                      ) : (
                        <Badge tone="red">Taqiq</Badge>
                      )
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {u.isBlocked ? <Badge tone="red">Blok</Badge> : <Badge tone="green">Faol</Badge>}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <RowMenu>
                      <button type="button" className={menuItemClass()} onClick={() => setEditUser(u)}>
                        <Pencil className="h-4 w-4" /> Tahrirlash
                      </button>
                      {u.role === 'driver' ? (
                        <button
                          type="button"
                          className={menuItemClass()}
                          onClick={() => {
                            if (
                              confirm(
                                'Haydovchiga 24 soatlik limitdan tashqari +1 e’lon imtiyozi berilsinmi?',
                              )
                            )
                              bonusMut.mutate(u.id)
                          }}
                        >
                          <Gift className="h-4 w-4 text-emerald-700" /> +1 e’lon
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className={menuItemClass()}
                        onClick={() => {
                          const next = !u.isBlocked
                          if (
                            confirm(
                              next
                                ? 'Foydalanuvchiga taqiq qo‘yilsinmi?'
                                : 'Taqiq olib tashlansinmi?',
                            )
                          )
                            blockMut.mutate({ id: u.id, isBlocked: next })
                        }}
                      >
                        {u.isBlocked ? <Unlock className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                        {u.isBlocked ? 'Taqiqni olish' : 'Bloklash'}
                      </button>
                      {u.role === 'driver' ? (
                        <button
                          type="button"
                          className={menuItemClass()}
                          onClick={() => {
                            if (
                              confirm(
                                '24 soatlik e’lon limiti noldan hisoblansinmi? E’lonlar o‘chmaydi.',
                              )
                            )
                              resetMut.mutate(u.id)
                          }}
                        >
                          <RefreshCw className="h-4 w-4" /> Limitni tozalash
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className={menuItemClass(true)}
                        onClick={() => {
                          if (confirm(`${u.fullName || u.id} ni o‘chirish?`)) removeMut.mutate(u.id)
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
          <EmptyState title="Foydalanuvchi topilmadi" hint="Qidiruv yoki filterni o‘zgartiring." />
        ) : null}
      </TableShell>

      {editUser ? (
        <UserEditModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSaved={(msg) => {
            setMessage(msg ?? 'Saqlangan')
            void queryClient.invalidateQueries({ queryKey: ['users'] })
            setEditUser(null)
          }}
          onError={(msg) => setMessage(msg)}
        />
      ) : null}
    </div>
  )
}

function UserEditModal({
  user,
  onClose,
  onSaved,
  onError,
}: {
  user: AdminUser
  onClose: () => void
  onSaved: (msg?: string) => void
  onError: (msg: string) => void
}) {
  const [fullName, setFullName] = useState(user.fullName)
  const [phone, setPhone] = useState(user.phone)
  const [role, setRole] = useState(user.role ?? 'passenger')
  const [isBlocked, setIsBlocked] = useState(user.isBlocked)
  const [canPublish, setCanPublish] = useState(user.canPublish)
  const [carModel, setCarModel] = useState(user.driver?.carModel ?? '')
  const [carColor, setCarColor] = useState(user.driver?.carColor ?? '')
  const [plateNumber, setPlateNumber] = useState(user.driver?.plateNumber ?? '')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await patchUser(user.id, {
        fullName,
        phone,
        role: role as 'driver' | 'passenger',
        isBlocked,
        canPublish,
        carModel,
        carColor,
        plateNumber,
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
      title="Foydalanuvchini tahrirlash"
      subtitle={user.id}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={`${btnGhost} flex-1`} onClick={onClose}>
            Bekor
          </button>
          <BusyButton
            disabled={saving}
            loading={saving}
            className={`${btnPrimary} flex-1`}
            onClick={() => void save()}
          >
            {saving ? 'Saqlanmoqda…' : 'Saqlash'}
          </BusyButton>
        </>
      }
    >
      {user.role === 'driver' ? (
        <p className="mb-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
          24 soat limiti: {user.publishWindow.used}/{user.publishWindow.limit}
          {user.publishWindow.bonus ? ` · imtiyoz +${user.publishWindow.bonus}` : ''}
        </p>
      ) : null}

      <div className="space-y-3">
        <Field label="Ism" value={fullName} onChange={setFullName} />
        <Field label="Telefon" value={phone} onChange={setPhone} />
        <label className="block text-xs font-semibold text-slate-600">Rol</label>
        <select className={fieldClass} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="driver">Haydovchi</option>
          <option value="passenger">Yo‘lovchi</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="accent-primary" checked={isBlocked} onChange={(e) => setIsBlocked(e.target.checked)} />
          Hisobni bloklash
        </label>
        {role === 'driver' ? (
          <>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="accent-primary"
                checked={canPublish}
                onChange={(e) => setCanPublish(e.target.checked)}
              />
              E’lon joylashtirishga ruxsat
            </label>
            <Field label="Mashina modeli" value={carModel} onChange={setCarModel} />
            <Field label="Rangi" value={carColor} onChange={setCarColor} />
            <Field label="Davlat raqami" value={plateNumber} onChange={setPlateNumber} />
          </>
        ) : null}
      </div>
    </Modal>
  )
}