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
// Pagamentos: exigir segredo/assinatura do fornecedor e validar order_id, valor e transição de estado.
/*
Lógica anterior:
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { order_id, status_pagamento } = body

    if (status_pagamento === 'PAID' || status_pagamento === 'success' || status_pagamento === 'succeeded') {
      const { error } = await supabaseAdmin
        .from('orders')
        .update({ payment_status: 'paid' })
        .eq('id', order_id)

      if (error) throw error
    }

    return NextResponse.json({ received: true })
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Pedido inválido.' }, { status: 400 })
  }
}
*/
