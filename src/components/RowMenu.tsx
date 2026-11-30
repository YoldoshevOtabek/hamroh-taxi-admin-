import { MoreVertical } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export function RowMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <div className="relative inline-flex justify-end" ref={root}>
      <button
        type="button"
        aria-label="Amallar"
        className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        onClick={() => setOpen((v) => !v)}
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-1 min-w-[200px] overflow-hidden rounded-xl border border-slate-200/80 bg-white py-1 shadow-xl ring-1 ring-slate-900/5">
          <div className="flex flex-col" onClick={() => setOpen(false)}>
            {children}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function menuItemClass(danger = false) {
  return `flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
    danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50'
  }`
}
