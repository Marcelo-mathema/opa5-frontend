// src/lib/cobranca.js
// Lançamento sem cobrança: assinatura, preços e "upgrade" ficam ocultos.
// Para voltar a cobrar: definir VITE_COBRANCA_ATIVA=1 no build (Vercel) e
// OPA5_ACESSO_GRATUITO=0 no backend (Render), com o Stripe configurado.
export const COBRANCA_ATIVA = import.meta.env.VITE_COBRANCA_ATIVA === '1'
