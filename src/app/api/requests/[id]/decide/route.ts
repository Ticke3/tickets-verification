import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await request.json()

    if (!['valid', 'invalid'].includes(status)) {
      return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
    }

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: updated, error: updateError } = await admin
      .from('requests')
      .update({ status, decided_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    if (!updated) {
      return NextResponse.json({ error: 'Aucune ligne mise à jour' }, { status: 404 })
    }

    const isValid = status === 'valid'
    await resend.emails.send({
      from: 'Vérification Tickets <onboarding@resend.dev>',
      to: updated.email,
      subject: isValid ? 'Votre ticket est valide' : 'Votre ticket n’est pas valide',
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; background: #111; color: #fff; padding: 24px; border-radius: 12px;">
          <h2 style="color: ${isValid ? '#34d399' : '#ef4444'};">
            ${isValid ? 'Ticket valide' : 'Ticket non valide'}
          </h2>
          <p>Type : <strong>${updated.type}</strong></p>
          <p>Numéro : <strong>${updated.number}</strong></p>
          <p style="margin-top: 16px;">
            ${isValid 
              ? 'Votre ticket a été vérifié et est valide.' 
              : 'Votre ticket n’a pas pu être validé. Contactez-nous si vous pensez qu’il s’agit d’une erreur.'}
          </p>
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ error: err.message || 'Erreur' }, { status: 500 })
  }
}
