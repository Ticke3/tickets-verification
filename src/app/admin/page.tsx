'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AdminDashboard() {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/admin/login')
        return
      }

      const { data } = await supabase
        .from('requests')
        .select('*')
        .order('created_at', { ascending: false })

      setRequests(data || [])
      setLoading(false)
    }
    load()
  }, [])

  async function decide(id: string, status: 'valid' | 'invalid') {
    const res = await fetch(`/api/requests/${id}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const data = await res.json()
    if (!res.ok) {
      alert('Erreur : ' + (data.error || 'Inconnue'))
      return
    }
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r))
  }

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Chargement...</div>

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6">
      <h1 className="text-2xl font-semibold mb-6">Espace Patron</h1>
      <div className="space-y-4">
        {requests.length === 0 && <p className="text-neutral-400">Aucune demande pour le moment.</p>}
        {requests.map((req) => (
          <div key={req.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p><strong>Type :</strong> {req.type}</p>
            <p><strong>Numéro :</strong> {req.number}</p>
            <p><strong>Email :</strong> {req.email}</p>
            <p><strong>Statut :</strong> {req.status}</p>
            {req.status === 'pending' && (
              <div className="flex gap-2 mt-3">
                <button onClick={() => decide(req.id, 'valid')} className="bg-green-600 px-4 py-2 rounded-lg">Valide</button>
                <button onClick={() => decide(req.id, 'invalid')} className="bg-red-600 px-4 py-2 rounded-lg">Non valide</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
