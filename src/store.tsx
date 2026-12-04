import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AppDataState, ListKey } from './types'
import { blank, starter, VERSION } from './starter'
import { uid } from './lib'

const KEY = 'rencana_nikah_rumahtangga_v1'
export const migrate = (raw: any): AppDataState => {
  const b = blank()
  return { ...b, ...raw, profile: { ...b.profile, ...(raw?.profile || {}) }, version: VERSION }
}
const load = (): AppDataState => { try { const r = localStorage.getItem(KEY); if (r) return migrate(JSON.parse(r)) } catch { /* data rusak: mulai dari contoh */ } return starter() }

interface Ctx {
  data: AppDataState; setData: (d: AppDataState) => void
  upsert: <K extends ListKey>(k: K, item: Partial<AppDataState[K][number]> & { id?: string }) => void
  remove: (k: ListKey, id: string) => void
  setProfile: (p: Partial<AppDataState['profile']>) => void
  saveError: boolean
}
const C = createContext<Ctx>(null as never)
export const useApp = () => useContext(C)

export function Provider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppDataState>(load)
  const [saveError, setErr] = useState(false)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); setErr(false) } catch { setErr(true) } }, [data])
  const upsert: Ctx['upsert'] = (k, item) => setData(d => {
    const list = d[k] as any[]
    const i = item.id ? list.findIndex(x => x.id === item.id) : -1
    const next = i >= 0 ? list.map((x, j) => (j === i ? { ...x, ...item } : x)) : [...list, { ...item, id: uid(), createdAt: new Date().toISOString() }]
    return { ...d, [k]: next }
  })
  const remove: Ctx['remove'] = (k, id) => setData(d => ({ ...d, [k]: (d[k] as any[]).filter(x => x.id !== id), ...(k === 'savingsPlans' ? { savingsTransactions: d.savingsTransactions.filter(t => t.planId !== id) } : {}) }))
  const setProfile = (p: Partial<AppDataState['profile']>) => setData(d => ({ ...d, profile: { ...d.profile, ...p } }))
  return <C.Provider value={{ data, setData, upsert, remove, setProfile, saveError }}>{children}</C.Provider>
}
