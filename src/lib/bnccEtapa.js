// src/lib/bnccEtapa.js
// Regras puras (sem React) para escolher o conjunto de competências BNCC pela etapa.
// As competências específicas de Matemática são diferentes no EF (CE1–CE8) e no
// EM (CE1–CE5, "Matemática e suas Tecnologias"); por isso a série decide a etapa.

// "1ª Série EM", "2ª série EM", "Ensino Médio", "1º ano EM" -> EM. Anos 1º–9º -> EF.
export function etapaDaSerie(serie) {
  const s = String(serie || '').trim()
  if (!s) return ''
  if (/\bEM\b|M[ée]dio|S[ée]rie/i.test(s)) return 'medio'
  if (/^\d+\s*[ºo°]?\s*ano\b/i.test(s)) return 'fundamental'
  return ''
}

// competencias = { fundamental: {disc: [{n,t}]}, medio: {disc: [{n,t}]} }
export function competenciasDaEtapa(competencias, serie) {
  const etapa = etapaDaSerie(serie)
  if (!etapa || !competencias) return {}
  return competencias[etapa] || {}
}

// Extrai as competências gravadas no texto do plano: [{n, t}]
export function competenciasGravadas(texto) {
  const out = []
  const re = /Compet[êe]ncia\s+Espec[íi]fica\s+(\d+)\s*:\s*([^\n]*)/gi
  for (const m of String(texto || '').matchAll(re)) {
    out.push({ n: parseInt(m[1], 10), t: m[2].trim() })
  }
  return out
}

const normalizar = (t) =>
  String(t || '').normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ').trim().toLowerCase()

// Remarca só o que corresponde ao conjunto atual (mesmo número E mesmo texto).
// Itens gravados de outra etapa (ex.: CE de EF num plano de EM) vão em `incompativeis`
// para o formulário avisar, sem converter o registro silenciosamente.
export function reconciliarGravadas(texto, lista) {
  const gravadas = competenciasGravadas(texto)
  const compativeis = []
  const incompativeis = []
  for (const g of gravadas) {
    const item = (lista || []).find((c) => c.n === g.n)
    const a = normalizar(g.t), b = normalizar(item?.t)
    const prefixo = Math.min(60, a.length, b.length)
    if (item && prefixo > 0 && a.slice(0, prefixo) === b.slice(0, prefixo)) compativeis.push(g.n)
    else incompativeis.push(g)
  }
  return { compativeis, incompativeis }
}

export function rotuloPlanos(n) {
  const v = Number(n) || 0
  return `${v} ${v === 1 ? 'plano' : 'planos'}`
}
