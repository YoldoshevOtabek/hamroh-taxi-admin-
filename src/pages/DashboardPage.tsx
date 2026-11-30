import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Bus,
  Users,
  ClipboardList,
  Car,
  Loader2,
  MessageSquarePlus,
  ArrowUpRight,
} from 'lucide-react'
import { apiErrorMessage, fetchOverview } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { Banner, PageHeader } from '../components/ui'

export function DashboardPage() {
  const token = useAuthStore((s) => s.token)
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['overview'],
    queryFn: fetchOverview,
    enabled: Boolean(token),
    retry: 2,
  })

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Yuklanmoqda…
      </p>
    )
  }
  if (isError || !data) {
    return (
      <div>
        <PageHeader title="Boshqaruv" description="Umumiy statistika" />
        <Banner tone="error">
          <span className="font-semibold">Ma’lumot olinmadi.</span> {apiErrorMessage(error)}
        </Banner>
        <button
          type="button"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
          onClick={() => void refetch()}
        >
          {isFetching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Qayta urinish
        </button>
      </div>
    )
  }

  const cards = [
    {
      label: 'Haydovchilar',
      value: data.users.drivers,
      icon: Car,
      to: '/users',
      tint: 'from-emerald-500/15 to-emerald-500/5 text-emerald-700',
    },
    {
      label: 'Yo‘lovchilar',
      value: data.users.passengers,
      icon: Users,
      to: '/users',
      tint: 'from-sky-500/15 to-sky-500/5 text-sky-700',
    },
    {
      label: 'Faol e’lonlar',
      value: data.tripsActive,
      icon: Bus,
      to: '/trips',
      tint: 'from-amber-500/15 to-amber-500/5 text-amber-700',
    },
    {
      label: 'Yo‘lovchi talablari',
      value: data.passengerRequests,
      icon: ClipboardList,
      to: '/requests',
      tint: 'from-violet-500/15 to-violet-500/5 text-violet-700',
    },
    {
      label: 'Talab va takliflar',
      value: data.feedback ?? 0,
      icon: MessageSquarePlus,
      to: '/feedback',
      tint: 'from-rose-500/15 to-rose-500/5 text-rose-700',
    },
  ]

  return (
    <div>
      <PageHeader
        title="Boshqaruv"
        description="Platforma holati — haydovchilar, e’lonlar va yo‘lovchi so‘rovlari."
      />

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/0.04),0_8px_24px_rgb(15_23_42/0.04)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
          >
            <div
              className={`inline-flex rounded-xl bg-gradient-to-br p-2.5 ${c.tint}`}
            >
              <c.icon className="h-5 w-5" />
            </div>
            <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">{c.value}</p>
            <p className="mt-1 text-sm text-slate-500">{c.label}</p>
            <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-slate-300 transition group-hover:text-slate-500" />
          </Link>
        ))}
      </div>
    </div>
  )
}
