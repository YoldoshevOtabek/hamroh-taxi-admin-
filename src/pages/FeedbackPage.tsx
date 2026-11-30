import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import {
  apiErrorMessage,
  deleteFeedback,
  fetchFeedback,
  patchFeedback,
} from '../services/api'
import { BusyButton } from '../components/BusyButton'
import type { FeedbackKind, FeedbackStatus } from '../types'
import {
  Badge,
  Banner,
  EmptyState,
  FilterChip,
  LoadingRow,
  PageHeader,
  TableShell,
  thClass,
  trClass,
} from '../components/ui'

const statusLabel: Record<FeedbackStatus, string> = {
  new: 'Yangi',
  read: "O'qilgan",
  done: 'Bajarilgan',
}

const kindLabel: Record<FeedbackKind, string> = {
  talab: 'Talab',
  taklif: 'Taklif',
}

function formatWhen(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('uz-UZ')
}

function statusTone(s: FeedbackStatus) {
  if (s === 'new') return 'amber' as const
  if (s === 'done') return 'green' as const
  return 'slate' as const
}

export function FeedbackPage() {
  const [kind, setKind] = useState<FeedbackKind | ''>('')
  const [status, setStatus] = useState<FeedbackStatus | ''>('')
  const [message, setMessage] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-feedback', kind, status],
    queryFn: () =>
      fetchFeedback({
        kind: kind || undefined,
        status: status || undefined,
      }),
  })

  const statusMut = useMutation({
    mutationFn: ({ id, next }: { id: string; next: FeedbackStatus }) => patchFeedback(id, next),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin-feedback'] }),
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  const removeMut = useMutation({
    mutationFn: deleteFeedback,
    onSuccess: () => {
      setMessage('O‘chirildi')
      void queryClient.invalidateQueries({ queryKey: ['admin-feedback'] })
      void queryClient.invalidateQueries({ queryKey: ['overview'] })
    },
    onError: (e) => setMessage(apiErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader
        title="Talab va takliflar"
        description="Mini-ilovadan yuborilgan xabarlar."
      />
      {message ? <Banner>{message}</Banner> : null}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(['', 'talab', 'taklif'] as const).map((k) => (
          <FilterChip key={k || 'all-kind'} active={kind === k} onClick={() => setKind(k)}>
            {k ? kindLabel[k] : 'Barcha tur'}
          </FilterChip>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
        {(['', 'new', 'read', 'done'] as const).map((s) => (
          <FilterChip key={s || 'all-status'} active={status === s} onClick={() => setStatus(s)}>
            {s ? statusLabel[s] : 'Barcha holat'}
          </FilterChip>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:hidden">
        {data?.items.map((r) => (
          <article
            key={r.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <Badge tone="violet">{kindLabel[r.kind] ?? r.kind}</Badge>
              <Badge tone={statusTone(r.status)}>{statusLabel[r.status]}</Badge>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-800">{r.message}</p>
            <p className="mt-2 text-xs text-slate-500">
              {r.userFullName}
              {r.userRole ? ` · ${r.userRole}` : ''}
              {r.userPhone ? ` · ${r.userPhone}` : ''}
            </p>
            <p className="text-xs text-slate-400">{formatWhen(r.createdAt)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.status !== 'read' ? (
                <BusyButton
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                  loading={statusMut.isPending && statusMut.variables?.id === r.id}
                  onClick={() => statusMut.mutate({ id: r.id, next: 'read' })}
                >
                  O‘qildi
                </BusyButton>
              ) : null}
              {r.status !== 'done' ? (
                <BusyButton
                  className="rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                  loading={statusMut.isPending && statusMut.variables?.id === r.id}
                  onClick={() => statusMut.mutate({ id: r.id, next: 'done' })}
                >
                  Bajarildi
                </BusyButton>
              ) : null}
              <BusyButton
                className="flex items-center gap-1 text-sm text-red-600"
                loading={removeMut.isPending && removeMut.variables === r.id}
                onClick={() => {
                  if (confirm('O‘chirish?')) removeMut.mutate(r.id)
                }}
              >
                <Trash2 className="h-4 w-4" /> O‘chirish
              </BusyButton>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden lg:block">
        <TableShell>
          <table className="min-w-full w-full text-left text-sm">
            <thead className="bg-slate-50/80">
              <tr>
                <th className={thClass()}>No</th>
                <th className={thClass()}>Xabar</th>
                <th className={thClass()}>Foydalanuvchi</th>
                <th className={thClass()}>Holat</th>
                <th className={thClass()}>Sana</th>
                <th className={thClass()} />
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <LoadingRow cols={6} />
              ) : (
                data?.items.map((r, index) => (
                  <tr key={r.id} className={`${trClass()} align-top`}>
                    <td className="px-4 py-3.5 text-slate-400">{index + 1}</td>
                    <td className="max-w-md px-4 py-3.5 whitespace-pre-wrap">{r.message}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{r.userFullName}</p>
                      <p className="text-xs text-slate-500">
                        {r.userRole ?? '—'}
                        {r.userPhone ? ` · ${r.userPhone}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={statusTone(r.status)}>{statusLabel[r.status]}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{formatWhen(r.createdAt)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-1">
                        {r.status !== 'read' ? (
                          <BusyButton
                            className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                            loading={statusMut.isPending && statusMut.variables?.id === r.id}
                            onClick={() => statusMut.mutate({ id: r.id, next: 'read' })}
                          >
                            O‘qildi
                          </BusyButton>
                        ) : null}
                        {r.status !== 'done' ? (
                          <BusyButton
                            className="rounded-xl border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700"
                            loading={statusMut.isPending && statusMut.variables?.id === r.id}
                            onClick={() => statusMut.mutate({ id: r.id, next: 'done' })}
                          >
                            Bajarildi
                          </BusyButton>
                        ) : null}
                        <BusyButton
                          className="rounded-xl border border-red-200 p-2 text-red-600"
                          loading={removeMut.isPending && removeMut.variables === r.id}
                          onClick={() => {
                            if (confirm('O‘chirish?')) removeMut.mutate(r.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </BusyButton>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!isLoading && data?.items.length === 0 ? (
            <EmptyState title="Hozircha xabar yo‘q" />
          ) : null}
        </TableShell>
      </div>
    </div>
  )
}
