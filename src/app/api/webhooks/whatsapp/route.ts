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
// WhatsApp: usar WHATSAPP_VERIFY_TOKEN e META_APP_SECRET para validar X-Hub-Signature-256 sobre o corpo bruto, em tempo constante.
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
  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 })
  }

  return NextResponse.json({ error: 'Token de verificação inválido' }, { status: 403 })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const entry = body.entry?.[0]
    const changes = entry?.changes?.[0]
    const value = changes?.value

    if (value?.messages?.[0]) {
      const messageObj = value.messages[0]
      const senderPhone = messageObj.from
      const messageText = messageObj.text?.body

      await supabaseAdmin.from('incoming_leads').insert([
        {
          channel: 'whatsapp',
          sender_phone_or_username: senderPhone,
          last_message: messageText || 'Multimedia / Outro',
          status: 'new',
        },
      ])
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err: unknown) {
    console.error('Erro no webhook do WhatsApp:', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Pedido inválido.' }, { status: 400 })
  }
}
*/
