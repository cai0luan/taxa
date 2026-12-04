import { useEffect, useState } from 'react'
import {
  Search, FileCheck2, CalendarCheck, Building2, BadgeCheck, CircleDot, Info, ShieldCheck, CalendarPlus,
} from 'lucide-react'
import { Button, Field, inputCls, SecureBadge, PageHeader } from '../components/ui'
import { CRAS } from '../lib/data'
import { maskCPF, maskProtocol, fmtDate, fmtDateTime, fmtLong, hideCPF, addBusinessDays } from '../lib/utils'
import { encontrarRegistro } from './Agendamento'

const ETAPAS = [
  { id: 'pre', t: 'Pré-cadastro realizado', icon: FileCheck2 },
  { id: 'agendado', t: 'Agendamento Confirmado', icon: CalendarCheck },
  { id: 'atendido', t: 'Atendimento presencial', icon: Building2 },
  { id: 'atualizado', t: 'Cadastro Atualizado', icon: BadgeCheck },
]

function situacao(reg) {
  const idx = ETAPAS.findIndex((e) => e.id === reg.status)
  const cras = reg.agendamento && CRAS.find((c) => c.id === reg.agendamento.crasId)
  if (reg.status === 'atualizado') {
    return { idx, label: 'Cadastro Atualizado', cor: 'bg-gov-green', prevista: 'Concluído', proximo: 'Mantenha seus dados atualizados sempre que houver mudança na família (no máximo a cada 2 anos).' }
  }
  if (reg.status === 'agendado') {
    return {
      idx, label: 'Agendamento Confirmado', cor: 'bg-gov-blue',
      prevista: `${fmtDate(reg.agendamento.data)} às ${reg.agendamento.hora}`,
      proximo: `Compareça ao ${cras.nome} (${cras.endereco}) com os documentos originais de todos os moradores.`,
    }
  }
  return {
    idx, label: 'Pré-cadastro realizado', cor: 'bg-[#C2850C]',
    prevista: `Agende até ${fmtDate(addBusinessDays(reg.criadoEm, 30))}`,
    proximo: 'Agende seu atendimento presencial no CRAS para concluir a inscrição/atualização no CadÚnico.',
  }
}

export default function Consulta({ registros, inicial, go, onAgendar }) {
  const [modo, setModo] = useState(inicial ? 'protocolo' : 'cpf')
  const [termo, setTermo] = useState(inicial || '')
  const [erro, setErro] = useState('')
  const [achado, setAchado] = useState(null)

  const executar = (t) => {
    const r = encontrarRegistro(registros, t)
    if (!r) {
      setAchado(null)
      setErro(modo === 'cpf' ? 'Nenhum registro encontrado para este CPF.' : 'Nenhum registro encontrado para este protocolo.')
      return
    }
    setErro('')
    setAchado(r.protocolo)
  }

  useEffect(() => {
    if (inicial) executar(inicial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inicial])

  const reg = achado && registros.find((r) => r.protocolo === achado)
  const sit = reg && situacao(reg)

  return (
    <>
      <PageHeader
        eyebrow="Acompanhamento"
        title="Consulta de Protocolo e Situação Cadastral"
        subtitle="Acompanhe o andamento do seu atendimento pelo CPF do Responsável Familiar ou pelo número de protocolo."
      />
      <div className="bg-gov-gray py-10">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <form
            onSubmit={(e) => { e.preventDefault(); executar(termo) }}
            className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 md:p-8"
            noValidate
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="inline-flex rounded-full bg-gov-gray p-1" role="group" aria-label="Tipo de busca">
                {[['cpf', 'Por CPF'], ['protocolo', 'Por Protocolo']].map(([id, l]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={modo === id}
                    onClick={() => { setModo(id); setTermo(''); setErro('') }}
                    className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${modo === id ? 'bg-gov-blue text-white' : 'text-gov-navy hover:bg-white'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <SecureBadge />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
              <div className="flex-1">
                <Field label={modo === 'cpf' ? 'CPF do Responsável Familiar' : 'Número de Protocolo'} id="consulta" error={erro}>
                  <input
                    id="consulta"
                    inputMode={modo === 'cpf' ? 'numeric' : 'text'}
                    value={termo}
                    onChange={(e) => setTermo(modo === 'cpf' ? maskCPF(e.target.value) : maskProtocol(e.target.value))}
                    placeholder={modo === 'cpf' ? '000.000.000-00' : 'PROT-2026-000000'}
                    className={inputCls(erro)}
                    aria-invalid={!!erro}
                    aria-describedby={erro ? 'consulta-err' : 'consulta-dica'}
                  />
                </Field>
              </div>
              <Button type="submit" className="sm:mb-0"><Search size={20} aria-hidden="true" /> Consultar</Button>
            </div>
            <p id="consulta-dica" className="mt-4 text-sm text-gray-600 flex gap-2">
              <Info size={16} className="shrink-0 mt-0.5 text-gov-blue" aria-hidden="true" />
              Demonstração: experimente o CPF 123.456.789-09 ou o protocolo PROT-{new Date().getFullYear()}-000123.
            </p>
          </form>

          {reg && (
            <section aria-live="polite" aria-labelledby="res-titulo" className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-6 md:p-8 border-b border-gray-200 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-600">Protocolo</p>
                  <h2 id="res-titulo" className="font-mono text-2xl font-extrabold text-gov-navy">{reg.protocolo}</h2>
                  <p className="text-body mt-1">{reg.nome} • CPF {hideCPF(reg.cpf)}</p>
                  <p className="text-sm text-gray-600">Aberto em {fmtDateTime(reg.criadoEm)}</p>
                </div>
                <span className={`inline-flex items-center gap-2 rounded-full ${sit.cor} text-white font-bold px-4 py-2`}>
                  <CircleDot size={16} aria-hidden="true" /> {sit.label}
                </span>
              </div>

              {/* Progresso */}
              <div className="px-6 md:px-8 py-6 bg-gov-gray">
                <ol className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {ETAPAS.map((e, i) => {
                    const done = i <= sit.idx
                    return (
                      <li key={e.id} className="flex items-center gap-3" aria-current={i === sit.idx ? 'step' : undefined}>
                        <span className={`grid place-items-center w-10 h-10 rounded-full shrink-0 ${done ? 'bg-gov-green text-white' : 'bg-white border-2 border-gray-300 text-gray-400'}`}>
                          <e.icon size={20} aria-hidden="true" />
                        </span>
                        <span className={`text-sm leading-tight ${done ? 'font-bold text-gov-navy' : 'text-gray-600'}`}>
                          {e.t}<span className="sr-only">{done ? ' (concluído)' : ' (pendente)'}</span>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>

              <div className="p-6 md:p-8 grid md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-4">
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-sm text-gray-600">Data prevista</p>
                    <p className="font-extrabold text-gov-navy text-lg">{sit.prevista}</p>
                  </div>
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-sm text-gray-600">Resultado da triagem</p>
                    <p className="font-semibold text-gov-navy">{reg.resultado}</p>
                  </div>
                  <div className="rounded-xl bg-gov-blue-soft p-4">
                    <p className="text-sm font-bold text-gov-blue">Próximo passo</p>
                    <p className="text-body text-sm mt-1">{sit.proximo}</p>
                    {reg.status === 'pre' && (
                      <Button className="mt-3 w-full" onClick={() => onAgendar(reg.protocolo)}>
                        <CalendarPlus size={18} aria-hidden="true" /> Agendar no CRAS
                      </Button>
                    )}
                    {reg.status === 'agendado' && (
                      <Button variant="secondary" className="mt-3 w-full" onClick={() => onAgendar(reg.protocolo)}>
                        Ver comprovante
                      </Button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <h3 className="font-bold text-lg text-gov-navy mb-4">Histórico de movimentações</h3>
                  <ol className="relative border-l-2 border-gray-200 ml-2 space-y-6">
                    {[...reg.historico].reverse().map((h, i) => (
                      <li key={`${h.data}-${i}`} className="pl-6 relative">
                        <span className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${i === 0 ? 'bg-gov-blue' : 'bg-gray-400'}`} aria-hidden="true" />
                        <p className="text-sm text-gray-600">{fmtDateTime(h.data)}</p>
                        <p className="font-bold text-gov-navy">{h.titulo}</p>
                        <p className="text-body text-sm">{h.desc}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="px-6 md:px-8 py-4 bg-gov-green-soft text-sm text-body flex gap-2 items-start">
                <ShieldCheck size={18} className="text-gov-green shrink-0 mt-0.5" aria-hidden="true" />
                Nenhuma etapa deste processo envolve pagamento. Se receber cobrança em nome deste atendimento, denuncie pelo 156.
              </div>
            </section>
          )}

          {!reg && !erro && (
            <div className="text-center text-gray-600 py-6">
              Ainda não tem protocolo?{' '}
              <button onClick={() => go('triagem')} className="font-semibold text-gov-blue hover:underline">Faça o pré-cadastro gratuito</button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
