import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, ShieldCheck } from 'lucide-react'
import axios from 'axios'
import { login } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { fieldClass } from '../components/ui'

export function LoginPage() {
  const navigate = useNavigate()
  const setToken = useAuthStore((s) => s.setToken)
  const [username, setUsername] = useState('Otabek')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const token = await login(username, password)
      setToken(token)
      navigate('/', { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(
            'Backendga ulanmadi. Lokal: cd backend && npm run dev (port 3001).',
          )
        } else if (err.response.status === 503) {
          setError(
            String(
              (err.response.data as { error?: string })?.error ??
                'Admin .env sozlanmagan (ADMIN_PASSWORD, ADMIN_API_TOKEN)',
            ),
          )
        } else if (err.response.status === 401) {
          setError('Login yoki parol noto‘g‘ri')
        } else {
          setError(`Server xatosi (${err.response.status})`)
        }
      } else {
        setError('Kutilmagan xatolik')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-sidebar">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-4 py-10 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-2xl lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden flex-col justify-between p-10 text-white lg:flex">
            <div className="flex items-center gap-3">
              <img
                src="/hamrohtaxi-logo.png"
                alt=""
                className="h-10 w-auto rounded-xl bg-white object-contain px-2.5 py-1.5"
              />
              <div>
                <p className="text-base font-bold tracking-tight">HamrohTaxi</p>
                <p className="text-xs text-slate-400">Admin console</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300/90">
                Control center
              </p>
              <h1 className="mt-3 max-w-md text-4xl font-bold leading-tight tracking-tight">
                Viloyatlararo taksi boshqaruvi
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
                Haydovchilar, e’lonlar, yo‘lovchi talablari va ommabop yo‘nalishlarni bitta
                professional paneldan boshqaring.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Xavfsiz admin sessiyasi
            </div>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col justify-center bg-white p-7 sm:p-10">
            <div className="mb-8 lg:hidden">
              <img
                src="/hamrohtaxi-logo.png"
                alt="HamrohTaxi"
                className="h-11 w-auto object-contain object-left"
              />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Kirish</h2>
            <p className="mt-1 text-sm text-slate-500">Admin hisobingiz bilan davom eting</p>

            <label className="mt-8 block text-xs font-semibold text-slate-600">Login</label>
            <input
              className={fieldClass}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />

            <label className="mt-4 block text-xs font-semibold text-slate-600">Parol</label>
            <input
              type="password"
              className={fieldClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            {error ? (
              <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-dark disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Panelga kirish
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
