'use client'

import { useState } from 'react'

export default function Home() {
  const [type, setType] = useState('Transcash')
  const [number, setNumber] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const formats: Record<string, { placeholder: string; help: string }> = {
    Transcash: {
      placeholder: '000000000000',
      help: '12 chiffres exactement. Les espaces et les tirets sont ignorés.',
    },
    PCS: {
      placeholder: 'AB12345678',
      help: '10 caractères, avec au moins un chiffre et une lettre. Les espaces et les tirets sont ignorés.',
    },
    Neosurf: {
      placeholder: 'AB12345678',
      help: '10 caractères alphanumériques. Les espaces et les tirets sont ignorés.',
    },
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const cleanNumber = number.replace(/[\s-]/g, '').toUpperCase()

    if (type === 'Transcash' && !/^\d{12}$/.test(cleanNumber)) {
      setError('Le numéro Transcash doit contenir exactement 12 chiffres.')
      setLoading(false)
      return
    }
    if ((type === 'PCS' || type === 'Neosurf') && !/^[A-Z0-9]{10}$/.test(cleanNumber)) {
      setError(`Le numéro ${type} doit contenir exactement 10 caractères alphanumériques.`)
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, number: cleanNumber, email }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erreur lors de l’envoi')
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50 flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-4 bg-white p-8 rounded-3xl shadow-xl">
          <div className="text-6xl">✅</div>
          <h1 className="text-2xl font-semibold text-neutral-900">Demande envoyée</h1>
          <p className="text-neutral-600">
            Votre demande a bien été envoyée. Vous recevrez un e-mail avec le résultat.
          </p>
          <p className="text-sm text-neutral-500">
            Pensez à vérifier vos indésirables / spam.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-red-50 via-white to-orange-50">
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-200/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-200/40 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

      <div className="relative z-10">
        <header className="pt-8 pb-4 text-center">
          <div className="flex justify-center items-center gap-6 mb-6">
            <img src="/logo-transcash.jpg" alt="Transcash" className="h-14 object-contain" />
            <img src="/logo-pcs.jpg" alt="PCS" className="h-14 object-contain" />
          </div>
          
          <div className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-1.5 rounded-full text-xs font-medium mb-6 shadow-lg">
            VÉRIFICATION IMMÉDIATE
          </div>

          <h1 className="text-4xl md:text-5xl font-serif font-medium leading-tight px-4 text-neutral-900">
            Vos tickets de recharge,<br />
            <span className="text-red-600">vérifiés</span> en un clin d’œil.
          </h1>
          <p className="mt-4 text-neutral-600 max-w-md mx-auto px-6">
            Indiquez le type de ticket et son numéro : nous contrôlons et vous répondons par e-mail.
          </p>
        </header>

        <div className="max-w-md mx-auto px-4 mb-6">
          <img 
            src="/illustration.jpg" 
            alt="Vérification tickets" 
            className="w-full rounded-2xl shadow-lg"
          />
        </div>

        <div className="text-center text-xs tracking-widest text-neutral-500 mb-3 font-medium">TICKETS ACCEPTÉS</div>
        <div className="flex justify-center gap-3 mb-8">
          <div className="px-5 py-2 rounded-full bg-red-600 text-white text-sm font-medium shadow">
            • TRANSCASH
          </div>
          <div className="px-5 py-2 rounded-full bg-white border border-neutral-200 text-neutral-700 text-sm font-medium">
            • PCS
          </div>
        </div>

        <div className="max-w-md mx-auto px-4 pb-20">
          <div className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-red-600 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2 text-sm font-medium">
                VÉRIFICATION DE TICKET
              </div>
              <div className="flex items-center gap-1 text-xs">
                SÉCURISÉ
              </div>
            </div>

            <div className="p-6 space-y-5">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-sm text-neutral-600 font-medium">Type de ticket</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full mt-1 bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                  >
                    <option>Transcash</option>
                    <option>PCS</option>
                    <option>Neosurf</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-neutral-600 font-medium">Numéro du ticket</label>
                  <input
                    type="text"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder={formats[type].placeholder}
                    className="w-full mt-1 bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 tracking-wider"
                    required
                  />
                  <p className="text-xs text-neutral-500 mt-2">{formats[type].help}</p>
                </div>

                <div>
                  <label className="text-sm text-neutral-600 font-medium">Adresse e-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@exemple.fr"
                    className="w-full mt-1 bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                    required
                  />
                  <p className="text-xs text-neutral-500 mt-2">Le résultat vous sera envoyé à cette adresse.</p>
                </div>

                {error && <p className="text-red-600 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-medium py-4 rounded-xl transition shadow-lg"
                >
                  {loading ? 'Envoi en cours...' : 'Vérifier →'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <section className="max-w-md mx-auto px-4 mt-12 mb-8">
          <h2 className="text-center text-2xl font-serif text-neutral-900 mb-6">Comment ça marche</h2>
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
                <div>
                  <h3 className="font-medium text-neutral-900">Saisissez le numéro</h3>
                  <p className="text-sm text-neutral-600 mt-1">Le code de votre ticket Transcash ou PCS, tel qu’il apparaît.</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
                <div>
                  <h3 className="font-medium text-neutral-900">Nous vérifions</h3>
                  <p className="text-sm text-neutral-600 mt-1">Votre demande part immédiatement à notre équipe.</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm font-bold flex-shrink-0">3</div>
                <div>
                  <h3 className="font-medium text-neutral-900">Recevez la réponse</h3>
                  <p className="text-sm text-neutral-600 mt-1">Le résultat arrive par e-mail, en général très vite.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-md mx-auto px-4 mb-12">
          <div className="bg-white/80 backdrop-blur rounded-2xl p-5 border border-neutral-200 text-sm text-neutral-600">
            Votre numéro de ticket et votre adresse e-mail sont utilisés uniquement pour vérifier votre ticket. Ils sont conservés 12 mois maximum, ne sont jamais revendus et aucun cookie de suivi n’est déposé. Vous pouvez demander la suppression de vos données à tout moment.
          </div>
          <div className="text-center mt-6 text-sm">
            <a href="/mentions-legales" className="underline text-neutral-700">Mentions légales & confidentialité</a>
          </div>
          <p className="text-center text-xs text-neutral-400 mt-4">© Vérification Ticket de Recharge</p>
        </section>
      </div>
    </div>
  )
              }
