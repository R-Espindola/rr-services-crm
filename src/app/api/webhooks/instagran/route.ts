import { NextResponse } from 'next/server'

const disabledResponse = () => NextResponse.json({ error: 'disabled' }, { status: 410 })

export function GET(request: Request) {
  void request
  return disabledResponse()
}

export function POST(request: Request) {
  void request
  return disabledResponse()
}

// DESATIVADO: reativar só com autenticação (ver notas)
// Instagram: usar INSTAGRAM_VERIFY_TOKEN e META_APP_SECRET para validar X-Hub-Signature-256 sobre o corpo bruto, em tempo constante.
/*
Lógica anterior (token anterior removido):
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: Request) {
  const url = new URL(request.url)
  const mode = url.searchParams.get('hub.mode')
  const token = url.searchParams.get('hub.verify_token')
  const challenge = url.searchParams.get('hub.challenge')
  const VERIFY_TOKEN = process.env.INSTAGRAM_VERIFY_TOKEN

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 })
  }

  return NextResponse.json({ error: 'Token de verificação inválido' }, { status: 403 })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const entry = body.entry?.[0]

    if (entry?.messaging?.[0]) {
      const messagingObj = entry.messaging[0]
      const senderId = messagingObj.sender?.id
      const messageText = messagingObj.message?.text

      await supabaseAdmin.from('incoming_leads').insert([
        {
          channel: 'instagram',
          sender_phone_or_username: `ig_${senderId}`,
          last_message: messageText || 'Mensagem direta',
          status: 'new',
        },
      ])
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err: unknown) {
    console.error('Erro no webhook do Instagram:', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Pedido inválido.' }, { status: 400 })
  }
}
*/
