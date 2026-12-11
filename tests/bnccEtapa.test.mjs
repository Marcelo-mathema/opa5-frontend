// Regressão P1/P2 (homologação R3.5). Executar: node --test tests/
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  etapaDaSerie, competenciasDaEtapa, reconciliarGravadas, rotuloPlanos,
} from '../src/lib/bnccEtapa.js'

const EF = { 'Matemática': Array.from({ length: 8 }, (_, i) => ({ n: i + 1, t: `EF ${i + 1} texto` })) }
EF['Matemática'][0].t = 'Reconhecer que a Matemática é uma ciência humana, fruto das necessidades'
const EM = { 'Matemática': Array.from({ length: 5 }, (_, i) => ({ n: i + 1, t: `EM ${i + 1} texto` })) }
EM['Matemática'][0].t = 'Utilizar estratégias, conceitos e procedimentos matemáticos para interpretar situações'
const COMP = { fundamental: EF, medio: EM }

test('séries usadas pelo formulário mapeiam para a etapa certa', () => {
  for (let a = 1; a <= 9; a++) assert.equal(etapaDaSerie(`${a}º Ano`), 'fundamental')
  for (const s of ['1ª Série EM', '2ª Série EM', '3ª Série EM', '1ª série em', 'Ensino Médio', '9º Ano EM'])
    assert.equal(etapaDaSerie(s), 'medio', s)
  assert.equal(etapaDaSerie(''), '')
  assert.equal(etapaDaSerie(undefined), '')
  assert.equal(etapaDaSerie('Turma livre'), '')
})

test('1ª/2ª/3ª Série EM recebem as 5 competências do EM, não as 8 do EF (P1)', () => {
  for (const s of ['1ª Série EM', '2ª Série EM', '3ª Série EM'])
    assert.equal(competenciasDaEtapa(COMP, s)['Matemática'].length, 5, s)
  assert.equal(competenciasDaEtapa(COMP, '6º Ano')['Matemática'].length, 8)
  assert.deepEqual(competenciasDaEtapa(COMP, ''), {})
  assert.deepEqual(competenciasDaEtapa(null, '6º Ano'), {})
})

test('reabertura: remarca apenas competências da mesma etapa', () => {
  const salvoEM = 'Competência Específica 1: ' + EM['Matemática'][0].t
  assert.deepEqual(reconciliarGravadas(salvoEM, EM['Matemática']), { compativeis: [1], incompativeis: [] })
})

test('plano legado com competência EF numa série EM não é convertido em silêncio', () => {
  const salvoEF = 'Competência Específica 1: ' + EF['Matemática'][0].t + '\nCompetência Específica 7: EF 7 texto'
  const r = reconciliarGravadas(salvoEF, EM['Matemática'])
  assert.deepEqual(r.compativeis, [])
  assert.deepEqual(r.incompativeis.map(c => c.n), [1, 7])
})

test('texto vazio não seleciona nada', () => {
  assert.deepEqual(reconciliarGravadas('', EM['Matemática']), { compativeis: [], incompativeis: [] })
})

test('contador do dashboard no singular e plural (P2)', () => {
  assert.equal(rotuloPlanos(0), '0 planos')
  assert.equal(rotuloPlanos(1), '1 plano')
  assert.equal(rotuloPlanos(2), '2 planos')
  assert.equal(rotuloPlanos(undefined), '0 planos')
})
