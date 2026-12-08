'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

type Request = {
  id: string
  type: string
  number: string
  email: string
  created_at: string
  found_in_base: boolean
  status: string
}

export default function AdminDashboard() {
  const [requests, setRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkUser()
    loadRequests()
  }, [])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/admin/login')
    } else {
      setUser(user)
    }
  }

  async function loadRequests() {
    const { data } = await supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    setRequests(data || [])
    setLoading(false)
  }

  async function decide(id: string, status: 'valid' | 'invalid') {
    await fetch(`/api/requests/${id}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    loadRequests()
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (loading) {
    return <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">Chargement...</div>
  }

  const stats = {
    total: requests.length,
    valid: requests.filter(r => r.status === 'valid').length,
    invalid: requests.filter(r => r.status === 'invalid').length,
    pending: requests.filter(r => r.status === 'pending').length,
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-neutral-800 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-lg p-2">
            <img src="/grok_1794911559286.jpg" alt="Logo" className="h-8 object-contain" />
          </div>
          <div>
            <h1 className="font-semibold">Tableau de bord</h1>
            <p className="text-xs text-neutral-400">Vérification de ticket</p>
          </div>
        </div>
        <button onClick={logout} className="text-sm text-neutral-400">Déconnexion</button>
      </header>

      <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-neutral-400">Total</p>
          <p className="text-2xl font-bold mt-1">{stats.total}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-emerald-400">Valides</p>
          <p className="text-2xl font-bold mt-1 text-emerald-400">{stats.valid}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-red-400">Non valides</p>
          <p className="text-2xl font-bold mt-1 text-red-400">{stats.invalid}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-yellow-400">En attente</p>
          <p className="text-2xl font-bold mt-1 text-yellow-400">{stats.pending}</p>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {requests.filter(r => r.status === 'pending').map((req) => (
          <div key={req.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-red-600/20 text-red-400 text-xs px-2 py-1 rounded-full">{req.type}</span>
            </div>
            <p className="text-xs text-neutral-500">Numéro de ticket</p>
            <p className="text-2xl font-bold tracking-wide mt-1">{req.number}</p>
            <div className="mt-4 space-y-1 text-sm text-neutral-400">
              <p>Email : {req.email}</p>
              <p>Date : {new Date(req.created_at).toLocaleString('fr-FR')}</p>
              <p className={req.found_in_base ? 'text-emerald-400' : 'text-red-400'}>
                {req.found_in_base ? 'Trouvé dans la base' : 'Non trouvé dans la base'}
              </p>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => decide(req.id, 'valid')}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-xl"
              >
                Ticket valide
              </button>
              <button
                onClick={() => decide(req.id, 'invalid')}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-medium py-3 rounded-xl"
              >
                Ticket non valide
              </button>
            </div>
          </div>
        ))}
        {requests.filter(r => r.status === 'pending').length === 0 && (
          <p className="text-center text-neutral-500 py-10">Aucune demande en attente</p>
        )}
      </div>
    </div>
  )
}
