import { useMemo, useState } from 'react'
import {
  MapPin, Clock, Phone, CalendarCheck, CheckCircle2, Printer, Copy, Search, RefreshCw,
  ClipboardList, BadgeCheck, Star, FileSearch,
} from 'lucide-react'
import { Button, Field, inputCls, SecureBadge, PageHeader } from '../components/ui'
import { CRAS, HORARIOS, documentosNecessarios } from '../lib/data'
import {
  nextBusinessDays, weekShort, dayMonth, fmtLong, hash, normalize, maskCPF, maskProtocol,
  onlyDigits, hideCPF,
} from '../lib/utils'

export const encontrarRegistro = (registros, termo) => {
  const t = termo.trim().toUpperCase()
  if (t.startsWith('PROT')) return registros.find((r) => r.protocolo === t)
  const d = onlyDigits(t)
  return d.length === 11 ? registros.find((r) => r.cpf === d) : undefined
}

function Comprovante({ reg, onReagendar, onConsultar }) {
  const [copied, setCopied] = useState(false)
  const cras = CRAS.find((c) => c.id === reg.agendamento.crasId)
  const texto = [
    'COMPROVANTE DE AGENDAMENTO – CRAS',
    `Protocolo: ${reg.protocolo}`,
    `Responsável: ${reg.nome} (CPF ${hideCPF(reg.cpf)})`,
    `Unidade: ${cras.nome} – ${cras.endereco}`,
    `Data: ${fmtLong(reg.agendamento.data)} às ${reg.agendamento.hora}`,
    'Leve os documentos originais de todos os moradores.',
    'SERVIÇO 100% GRATUITO – nunca pague taxas para cadastro ou liberação de benefícios.',
  ].join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* sem permissão */ }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl bg-gov-green-soft border-2 border-gov-green p-5 flex items-center gap-3 mb-6 print:hidden" role="status">
        <CheckCircle2 size={32} className="text-gov-green shrink-0" aria-hidden="true" />
        <div>
          <p className="font-extrabold text-gov-green text-lg">Agendamento Confirmado</p>
          <p className="text-body">Compareça no dia e horário marcados com os documentos listados abaixo.</p>
        </div>
      </div>

      <article id="comprovante" className="print-area bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
        <header className="bg-gov-blue text-white px-6 py-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-white/80">COMPROVANTE DE AGENDAMENTO</p>
            <p className="text-2xl font-extrabold font-mono tracking-wider">{reg.protocolo}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-gov-green px-3 py-1 text-xs font-extrabold">
            <BadgeCheck size={14} aria-hidden="true" /> SERVIÇO GRATUITO
          </span>
        </header>
        <div className="p-6 grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600">Responsável Familiar</p>
            <p className="font-bold text-gov-navy">{reg.nome}</p>
            <p className="text-sm text-gray-600 mt-0.5">CPF {hideCPF(reg.cpf)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Data e horário</p>
            <p className="font-bold text-gov-navy">{fmtLong(reg.agendamento.data)}</p>
            <p className="text-2xl font-extrabold text-gov-blue">{reg.agendamento.hora}</p>
          </div>
          <div className="sm:col-span-2 rounded-xl bg-gov-gray p-4">
            <p className="font-bold text-gov-navy">{cras.nome}</p>
            <p className="flex items-center gap-2 text-body mt-1"><MapPin size={16} aria-hidden="true" /> {cras.endereco}</p>
            <p className="flex items-center gap-2 text-body mt-1"><Clock size={16} aria-hidden="true" /> {cras.horario}</p>
            <p className="flex items-center gap-2 text-body mt-1"><Phone size={16} aria-hidden="true" /> {cras.telefone}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="font-bold text-gov-navy mb-2 flex items-center gap-2"><ClipboardList size={18} aria-hidden="true" /> Leve os documentos originais</p>
            <ul className="grid gap-1.5 text-sm">
              {documentosNecessarios({}).map((d) => (
                <li key={d} className="flex gap-2"><CheckCircle2 size={16} className="text-gov-green shrink-0 mt-0.5" aria-hidden="true" />{d}</li>
              ))}
            </ul>
          </div>
          <p className="sm:col-span-2 rounded-xl border-l-4 border-gov-yellow bg-[#FFF8DB] p-4 text-sm text-body">
            <strong>Lembrete de gratuidade:</strong> o atendimento no CRAS é gratuito. Ninguém pode cobrar taxa, Pix ou boleto
            para cadastrar, atualizar ou liberar benefícios. Denúncias: Ouvidoria 156.
          </p>
        </div>
      </article>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 print:hidden">
        <Button onClick={() => window.print()} className="flex-1"><Printer size={20} aria-hidden="true" /> Imprimir comprovante</Button>
        <Button variant="secondary" onClick={copy}><Copy size={20} aria-hidden="true" /> {copied ? 'Copiado!' : 'Copiar texto'}</Button>
        <Button variant="ghost" onClick={onReagendar}><RefreshCw size={20} aria-hidden="true" /> Reagendar</Button>
        <Button variant="ghost" onClick={onConsultar}><FileSearch size={20} aria-hidden="true" /> Acompanhar</Button>
      </div>
    </div>
  )
}

export default function Agendamento({ registros, salvar, protocoloAtual, setProtocoloAtual, go, onConsultar }) {
  const reg = registros.find((r) => r.protocolo === protocoloAtual)
  const [busca, setBusca] = useState('')
  const [buscaErro, setBuscaErro] = useState('')
  const [reagendar, setReagendar] = useState(false)

  const sugerido = useMemo(() => {
    if (!reg) return CRAS[0].id
    const b = normalize(reg.bairro)
    return (CRAS.find((c) => c.bairros.some((x) => b.includes(x) || x.includes(b))) || CRAS[0]).id
  }, [reg])

  const [crasId, setCrasId] = useState(null)
  const [dia, setDia] = useState(null)
  const [hora, setHora] = useState(null)
  const [erro, setErro] = useState('')
  const cras = crasId || sugerido
  const dias = useMemo(() => nextBusinessDays(10), [])

  const disponivel = (d, h) => hash(`${cras}|${d.toDateString()}|${h}`) % 3 !== 0

  const buscar = (e) => {
    e.preventDefault()
    const r = encontrarRegistro(registros, busca)
    if (!r) {
      setBuscaErro('Nenhum pré-cadastro encontrado. Verifique o número ou faça o pré-cadastro gratuito.')
      return
    }
    setBuscaErro('')
    setProtocoloAtual(r.protocolo)
  }

  const confirmar = () => {
    if (!dia || !hora) {
      setErro('Selecione uma data e um horário disponíveis.')
      return
    }
    const c = CRAS.find((x) => x.id === cras)
    const agora = new Date().toISOString()
    salvar({
      ...reg,
      status: 'agendado',
      agendamento: { crasId: cras, data: dia.toISOString(), hora },
      historico: [
        ...reg.historico,
        { data: agora, titulo: reagendar ? 'Agendamento alterado' : 'Agendamento Confirmado', desc: `${c.nome} – ${fmtLong(dia)} às ${hora}.` },
      ],
    })
    setReagendar(false)
    setErro('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const header = (
    <PageHeader
      eyebrow="Atendimento presencial"
      title="Agendamento no CRAS"
      subtitle="Escolha a unidade mais próxima e o melhor horário para levar seus documentos. O agendamento é gratuito."
    />
  )

  // Sem protocolo: busca
  if (!reg) {
    return (
      <>
        {header}
        <div className="bg-gov-gray py-10">
          <div className="max-w-xl mx-auto px-4">
            <form onSubmit={buscar} className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 md:p-8" noValidate>
              <SecureBadge />
              <h2 className="mt-4 text-xl font-extrabold text-gov-navy">Informe seu protocolo ou CPF</h2>
              <p className="text-body mt-1 mb-5">Para agendar é necessário ter feito o pré-cadastro gratuito.</p>
              <Field label="Protocolo ou CPF" id="busca-ag" error={buscaErro}>
                <input
                  id="busca-ag"
                  value={busca}
                  onChange={(e) => {
                    const v = e.target.value
                    setBusca(/^[pP]/.test(v) ? maskProtocol(v) : maskCPF(v))
                  }}
                  placeholder="PROT-2026-000000 ou 000.000.000-00"
                  className={inputCls(buscaErro)}
                  aria-invalid={!!buscaErro}
                  aria-describedby={buscaErro ? 'busca-ag-err' : undefined}
                />
              </Field>
              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <Button type="submit" className="flex-1"><Search size={20} aria-hidden="true" /> Buscar</Button>
                <Button type="button" variant="secondary" onClick={() => go('triagem')}>Fazer pré-cadastro</Button>
              </div>
            </form>
          </div>
        </div>
      </>
    )
  }

  // Já agendado
  if (reg.agendamento && !reagendar) {
    return (
      <>
        {header}
        <div className="bg-gov-gray py-10 px-4">
          <Comprovante
            reg={reg}
            onReagendar={() => { setReagendar(true); setDia(null); setHora(null) }}
            onConsultar={() => onConsultar(reg.protocolo)}
          />
        </div>
      </>
    )
  }

  const crasSel = CRAS.find((c) => c.id === cras)

  return (
    <>
      {header}
      <div className="bg-gov-gray py-10">
        <div className="max-w-5xl mx-auto px-4 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-gray-600">Protocolo</p>
              <p className="font-mono font-extrabold text-gov-navy text-lg">{reg.protocolo}</p>
              <p className="text-sm text-body">{reg.nome} • Bairro informado: <strong>{reg.bairro}</strong></p>
            </div>
            <SecureBadge />
          </div>

          {/* 1. Unidade */}
          <section className="bg-white rounded-2xl border border-gray-200 p-5 md:p-7" aria-labelledby="s-unidade">
            <h2 id="s-unidade" className="text-xl font-extrabold text-gov-navy mb-4">1. Escolha a unidade CRAS</h2>
            <div className="grid md:grid-cols-2 gap-4" role="radiogroup" aria-labelledby="s-unidade">
              {CRAS.map((c) => {
                const sel = c.id === cras
                return (
                  <button
                    key={c.id}
                    role="radio"
                    aria-checked={sel}
                    aria-label={`${c.nome}, ${c.endereco}${c.id === sugerido ? ", mais próximo" : ""}`}
                    onClick={() => { setCrasId(c.id); setDia(null); setHora(null) }}
                    className={`text-left rounded-xl border-2 p-4 transition-colors ${sel ? 'border-gov-blue bg-gov-blue-soft' : 'border-gray-300 hover:border-gov-blue'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-gov-navy">{c.nome}</p>
                      {c.id === sugerido && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gov-green text-white text-xs font-bold px-2 py-0.5 shrink-0">
                          <Star size={12} aria-hidden="true" /> Mais próximo
                        </span>
                      )}
                    </div>
                    <p className="flex items-center gap-2 text-sm text-body mt-2"><MapPin size={15} aria-hidden="true" /> {c.endereco}</p>
                    <p className="flex items-center gap-2 text-sm text-body mt-1"><Clock size={15} aria-hidden="true" /> {c.horario}</p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 2. Data e horário */}
          <section className="bg-white rounded-2xl border border-gray-200 p-5 md:p-7" aria-labelledby="s-data">
            <h2 id="s-data" className="text-xl font-extrabold text-gov-navy mb-4">2. Escolha a data e o horário</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1" role="radiogroup" aria-label="Datas disponíveis">
              {dias.map((d) => {
                const sel = dia && d.getTime() === dia.getTime()
                return (
                  <button
                    key={d.toISOString()}
                    role="radio"
                    aria-checked={!!sel}
                    aria-label={fmtLong(d)}
                    onClick={() => { setDia(d); setHora(null); setErro('') }}
                    className={`shrink-0 w-20 rounded-xl border-2 py-3 text-center transition-colors ${sel ? 'border-gov-blue bg-gov-blue text-white' : 'border-gray-300 hover:border-gov-blue text-gov-navy'}`}
                  >
                    <span className="block text-xs font-semibold uppercase">{weekShort(d)}</span>
                    <span className="block text-lg font-extrabold">{dayMonth(d)}</span>
                  </button>
                )
              })}
            </div>

            {dia ? (
              <div className="mt-5">
                <p className="font-semibold text-gov-navy mb-3">{fmtLong(dia)}</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-2" role="radiogroup" aria-label="Horários">
                  {HORARIOS.map((h) => {
                    const ok = disponivel(dia, h)
                    const sel = hora === h
                    return (
                      <button
                        key={h}
                        role="radio"
                        aria-checked={sel}
                        disabled={!ok}
                        aria-label={ok ? `Horário ${h}` : `Horário ${h} indisponível`}
                        onClick={() => { setHora(h); setErro('') }}
                        className={`rounded-lg border-2 py-2.5 font-bold transition-colors ${
                          !ok
                            ? 'border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed'
                            : sel
                            ? 'border-gov-green bg-gov-green text-white'
                            : 'border-gray-300 text-gov-navy hover:border-gov-blue'
                        }`}
                      >
                        {h}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-sm text-gray-600 flex flex-wrap gap-4">
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded border-2 border-gray-300" /> Disponível</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gov-green" /> Selecionado</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gray-200" /> Indisponível</span>
                </p>
              </div>
            ) : (
              <p className="mt-4 text-gray-600">Selecione uma data para ver os horários disponíveis.</p>
            )}
          </section>

          {/* Confirmação */}
          <section className="bg-white rounded-2xl border border-gray-200 p-5 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-600">Resumo</p>
              <p className="font-bold text-gov-navy">{crasSel.nome}</p>
              <p className="text-body">
                {dia ? <span>{fmtLong(dia)}</span> : 'Data não selecionada'}
                {hora && <> às <strong>{hora}</strong></>}
              </p>
              {erro && <p role="alert" className="text-sm text-[#B3261E] font-medium mt-1">{erro}</p>}
            </div>
            <div className="flex gap-3">
              {reagendar && <Button variant="ghost" onClick={() => setReagendar(false)}>Cancelar</Button>}
              <Button variant="green" onClick={confirmar}>
                <CalendarCheck size={20} aria-hidden="true" /> Confirmar Agendamento
              </Button>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
