import { useRef, useState } from 'react'
import {
  Users, Wallet, UserRound, ClipboardCheck, Minus, Plus, ArrowLeft, ArrowRight, Check,
  CheckCircle2, AlertTriangle, Info, CalendarCheck, Printer, FileSearch, Copy, ShieldCheck,
} from 'lucide-react'
import { Button, Field, inputCls, SecureBadge, PageHeader } from '../components/ui'
import { FAIXAS_RENDA, MORADIA, GRUPOS, avaliarElegibilidade, documentosNecessarios } from '../lib/data'
import {
  maskCPF, maskPhone, maskCEP, maskDate, isValidCPF, parseDateBR, ageFrom, onlyDigits, genProtocol,
} from '../lib/utils'

const STEPS = [
  { t: 'Composição Familiar', icon: Users },
  { t: 'Renda e Moradia', icon: Wallet },
  { t: 'Responsável Familiar', icon: UserRound },
  { t: 'Resumo e Protocolo', icon: ClipboardCheck },
]

const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function OptionCard({ checked, onChange, name, type = 'radio', children }) {
  return (
    <label
      className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 cursor-pointer transition-colors ${
        checked ? 'border-gov-blue bg-gov-blue-soft hc-sel' : 'border-gray-300 hover:border-gov-blue'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="w-5 h-5 accent-[#1351B4] shrink-0" />
      <span className="font-medium text-gov-navy">{children}</span>
    </label>
  )
}

// Estado inicial do wizard — mantido no App para não se perder ao navegar entre telas.
export const WIZARD_INICIAL = {
  step: 0,
  pessoas: 1,
  grupos: { gestante: false, criancas: false, idosos: false, pcd: false },
  faixa: '',
  moradia: '',
  dados: { cpf: '', nome: '', nascimento: '', telefone: '', bairro: '', cep: '' },
  lgpd: false,
  registro: null,
}

export default function Triagem({ wizard, setWizard, registros, salvar, onAgendar, onConsultar, onVoltarConfirmacao }) {
  // Cria um par [valor, setter] ligado a uma chave do estado elevado (aceita valor ou função)
  const campo = (k) => [
    wizard[k],
    (v) => setWizard((w) => ({ ...w, [k]: typeof v === 'function' ? v(w[k]) : v })),
  ]
  const [step, setStep] = campo('step')
  const [pessoas, setPessoas] = campo('pessoas')
  const [grupos, setGrupos] = campo('grupos')
  const [faixa, setFaixa] = campo('faixa')
  const [moradia, setMoradia] = campo('moradia')
  const [dados, setDados] = campo('dados')
  const [lgpd, setLgpd] = campo('lgpd')
  const [registro, setRegistro] = campo('registro')
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState(false)
  const cardRef = useRef(null)

  const setD = (k, mask) => (e) => setDados((d) => ({ ...d, [k]: mask ? mask(e.target.value) : e.target.value }))

  const focusTop = () => setTimeout(() => cardRef.current?.focus(), 30)

  const validate = () => {
    const e = {}
    if (step === 1) {
      if (!faixa) e.faixa = 'Selecione a faixa de renda familiar.'
      if (!moradia) e.moradia = 'Selecione a situação de moradia.'
    }
    if (step === 2) {
      if (!isValidCPF(dados.cpf)) e.cpf = 'Informe um CPF válido (000.000.000-00).'
      if (dados.nome.trim().split(/\s+/).length < 2) e.nome = 'Informe o nome completo.'
      const dt = parseDateBR(dados.nascimento)
      if (!dt) e.nascimento = 'Informe uma data válida (dd/mm/aaaa).'
      else if (ageFrom(dt) < 16 || ageFrom(dt) > 120) e.nascimento = 'O Responsável Familiar deve ter pelo menos 16 anos.'
      if (onlyDigits(dados.telefone).length < 10) e.telefone = 'Informe um telefone válido com DDD.'
      if (dados.bairro.trim().length < 3) e.bairro = 'Informe o bairro.'
      if (dados.cep && onlyDigits(dados.cep).length !== 8) e.cep = 'CEP incompleto (00000-000).'
      if (!lgpd) e.lgpd = 'É necessário concordar com o uso dos dados para a triagem.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (!validate()) return
    if (step === 2) {
      const resultado = avaliarElegibilidade({ pessoas, faixa, grupos })
      const cpf = onlyDigits(dados.cpf)
      const existente = registros.find((r) => r.cpf === cpf)
      const agora = new Date().toISOString()
      const reg = existente
        ? {
            ...existente, nome: dados.nome.trim(), bairro: dados.bairro.trim(), resultado: resultado.titulo,
            historico: [...existente.historico, { data: agora, titulo: 'Pré-cadastro atualizado', desc: 'Dados da triagem digital revisados pelo cidadão.' }],
          }
        : {
            protocolo: genProtocol(registros.map((r) => r.protocolo)),
            cpf, nome: dados.nome.trim(), telefone: dados.telefone, bairro: dados.bairro.trim(), cep: dados.cep,
            criadoEm: agora, resultado: resultado.titulo, status: 'pre', agendamento: null,
            historico: [{ data: agora, titulo: 'Pré-cadastro realizado', desc: 'Triagem digital concluída no portal.' }],
          }
      salvar(reg)
      setRegistro({ ...reg, avaliacao: resultado })
    }
    setStep((s) => s + 1)
    focusTop()
  }

  const back = () => {
    setErrors({})
    setStep((s) => s - 1)
    focusTop()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(registro.protocolo)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* navegador sem permissão de área de transferência */ }
  }

  const pct = ((step + 1) / STEPS.length) * 100
  const av = registro?.avaliacao
  const nivelStyle = {
    alto: ['bg-gov-green-soft border-gov-green text-gov-green', CheckCircle2],
    medio: ['bg-gov-blue-soft border-gov-blue text-gov-blue', Info],
    baixo: ['bg-[#FFF8DB] border-[#C2850C] text-[#7A5B00]', AlertTriangle],
  }

  return (
    <>
      <PageHeader
        eyebrow="Triagem & Pré-Cadastro"
        title="Simulador de Elegibilidade"
        subtitle="Responda às perguntas para saber se sua família tem perfil para o CadÚnico. Não há nenhuma cobrança em nenhuma etapa."
      />
      <div className="bg-gov-gray py-8 md:py-12">
        <div className="max-w-3xl mx-auto px-4">
          <div
            ref={cardRef}
            tabIndex={-1}
            className="print-area bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden focus:outline-none"
            aria-labelledby="step-title"
          >
            {/* Progresso */}
            <div className="px-5 md:px-8 pt-6 pb-5 border-b border-gray-200 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="text-sm font-semibold text-gray-600">Etapa {step + 1} de {STEPS.length}</p>
                <SecureBadge />
              </div>
              <div className="h-2 rounded-full bg-gray-200 overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da triagem">
                <div className="hc-fill h-full bg-gov-blue transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
              <ol className="mt-4 grid grid-cols-4 gap-2">
                {STEPS.map((s, i) => (
                  <li key={s.t} aria-current={i === step ? 'step' : undefined} className="flex flex-col items-center text-center gap-1.5">
                    <span
                      className={`grid place-items-center w-9 h-9 rounded-full text-sm font-bold ${
                        i < step ? 'bg-gov-green text-white' : i === step ? 'bg-gov-blue text-white' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {i < step ? <Check size={18} aria-hidden="true" /> : <s.icon size={18} aria-hidden="true" />}
                    </span>
                    <span className={`text-xs leading-tight hidden sm:block ${i === step ? 'font-bold text-gov-navy' : 'text-gray-600'}`}>{s.t}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="p-5 md:p-8">
              <h2 id="step-title" className="text-2xl font-extrabold text-gov-navy mb-6">
                {STEPS[step].t}
              </h2>

              {/* ETAPA 1 */}
              {step === 0 && (
                <div className="space-y-8">
                  <div>
                    <p id="pessoas-lbl" className="font-semibold text-gov-navy mb-3">Quantas pessoas moram na residência (incluindo você)?</p>
                    <div className="flex items-center gap-4" role="group" aria-labelledby="pessoas-lbl">
                      <button
                        onClick={() => setPessoas((p) => Math.max(1, p - 1))}
                        className="grid place-items-center w-12 h-12 rounded-full border-2 border-gov-blue text-gov-blue hover:bg-gov-blue-soft"
                        aria-label="Diminuir quantidade de pessoas"
                      >
                        <Minus size={20} />
                      </button>
                      <output aria-live="polite" className="text-4xl font-extrabold text-gov-navy w-14 text-center">{pessoas}</output>
                      <button
                        onClick={() => setPessoas((p) => Math.min(20, p + 1))}
                        className="grid place-items-center w-12 h-12 rounded-full border-2 border-gov-blue text-gov-blue hover:bg-gov-blue-soft"
                        aria-label="Aumentar quantidade de pessoas"
                      >
                        <Plus size={20} />
                      </button>
                      <span className="text-gray-600">{pessoas === 1 ? 'pessoa' : 'pessoas'}</span>
                    </div>
                  </div>
                  <fieldset>
                    <legend className="font-semibold text-gov-navy mb-3">Na família há (marque todas que se aplicam):</legend>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {GRUPOS.map((g) => (
                        <OptionCard
                          key={g.id}
                          type="checkbox"
                          name={g.id}
                          checked={grupos[g.id]}
                          onChange={() => setGrupos((x) => ({ ...x, [g.id]: !x[g.id] }))}
                        >
                          {g.label}
                        </OptionCard>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}

              {/* ETAPA 2 */}
              {step === 1 && (
                <div className="space-y-8">
                  <fieldset aria-describedby={errors.faixa ? 'faixa-err' : 'faixa-hint'}>
                    <legend className="font-semibold text-gov-navy mb-1">Qual a renda mensal total da família?</legend>
                    <p id="faixa-hint" className="text-sm text-gray-600 mb-3">
                      Some salários, bicos, pensões e aposentadorias de todos os moradores. Não inclua o valor do Bolsa Família.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {FAIXAS_RENDA.map((f) => (
                        <OptionCard key={f.id} name="faixa" checked={faixa === f.id} onChange={() => setFaixa(f.id)}>
                          {f.label}
                        </OptionCard>
                      ))}
                    </div>
                    {errors.faixa && <p id="faixa-err" role="alert" className="text-sm text-[#B3261E] font-medium mt-2">{errors.faixa}</p>}
                  </fieldset>
                  <fieldset>
                    <legend className="font-semibold text-gov-navy mb-3">Qual a situação de moradia?</legend>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {MORADIA.map((m) => (
                        <OptionCard key={m.id} name="moradia" checked={moradia === m.id} onChange={() => setMoradia(m.id)}>
                          {m.label}
                        </OptionCard>
                      ))}
                    </div>
                    {errors.moradia && <p role="alert" className="text-sm text-[#B3261E] font-medium mt-2">{errors.moradia}</p>}
                  </fieldset>
                  {faixa && (
                    <div className="rounded-xl bg-gov-gray p-4 text-sm text-body flex gap-2" aria-live="polite">
                      <Info size={18} className="text-gov-blue shrink-0 mt-0.5" aria-hidden="true" />
                      Renda estimada por pessoa: <strong className="text-gov-navy">
                        {brl((FAIXAS_RENDA.find((f) => f.id === faixa)?.valor || 0) / pessoas)}
                      </strong>
                      <span className="text-gray-600">(cálculo automático)</span>
                    </div>
                  )}
                </div>
              )}

              {/* ETAPA 3 */}
              {step === 2 && (
                <form className="grid sm:grid-cols-2 gap-5" onSubmit={(e) => { e.preventDefault(); next() }} noValidate>
                  <div className="sm:col-span-2">
                    <Field label="CPF do Responsável Familiar" id="cpf" error={errors.cpf}>
                      <input id="cpf" inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={dados.cpf} onChange={setD('cpf', maskCPF)} className={inputCls(errors.cpf)} aria-invalid={!!errors.cpf} aria-describedby={errors.cpf ? 'cpf-err' : undefined} />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Nome completo" id="nome" error={errors.nome}>
                      <input id="nome" autoComplete="name" placeholder="Como consta no documento" value={dados.nome} onChange={setD('nome')} className={inputCls(errors.nome)} aria-invalid={!!errors.nome} aria-describedby={errors.nome ? 'nome-err' : undefined} />
                    </Field>
                  </div>
                  <Field label="Data de nascimento" id="nasc" error={errors.nascimento}>
                    <input id="nasc" inputMode="numeric" placeholder="dd/mm/aaaa" value={dados.nascimento} onChange={setD('nascimento', maskDate)} className={inputCls(errors.nascimento)} aria-invalid={!!errors.nascimento} aria-describedby={errors.nascimento ? 'nasc-err' : undefined} />
                  </Field>
                  <Field label="Telefone / WhatsApp" id="tel" error={errors.telefone}>
                    <input id="tel" inputMode="tel" autoComplete="tel" placeholder="(00) 00000-0000" value={dados.telefone} onChange={setD('telefone', maskPhone)} className={inputCls(errors.telefone)} aria-invalid={!!errors.telefone} aria-describedby={errors.telefone ? 'tel-err' : undefined} />
                  </Field>
                  <Field label="Bairro" id="bairro" error={errors.bairro} hint="Usado para indicar o CRAS mais próximo.">
                    <input id="bairro" placeholder="Ex.: Centro" value={dados.bairro} onChange={setD('bairro')} className={inputCls(errors.bairro)} aria-invalid={!!errors.bairro} aria-describedby={errors.bairro ? 'bairro-err' : undefined} />
                  </Field>
                  <Field label="CEP (opcional)" id="cep" error={errors.cep}>
                    <input id="cep" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={dados.cep} onChange={setD('cep', maskCEP)} className={inputCls(errors.cep)} aria-invalid={!!errors.cep} aria-describedby={errors.cep ? 'cep-err' : undefined} />
                  </Field>
                  <div className="sm:col-span-2">
                    <label className="flex items-start gap-3 rounded-xl bg-gov-gray p-4 cursor-pointer">
                      <input type="checkbox" checked={lgpd} onChange={(e) => setLgpd(e.target.checked)} className="w-5 h-5 mt-0.5 accent-[#1351B4] shrink-0" aria-describedby={errors.lgpd ? 'lgpd-err' : undefined} />
                      <span className="text-sm text-body">
                        <ShieldCheck size={16} className="inline text-gov-green mr-1 -mt-0.5" aria-hidden="true" />
                        Autorizo o uso destes dados exclusivamente para triagem e agendamento de atendimento socioassistencial, conforme a
                        Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
                      </span>
                    </label>
                    {errors.lgpd && <p id="lgpd-err" role="alert" className="text-sm text-[#B3261E] font-medium mt-1">{errors.lgpd}</p>}
                  </div>
                  <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
                </form>
              )}

              {/* ETAPA 4 */}
              {step === 3 && registro && (
                <div className="space-y-7">
                  {(() => {
                    const [cls, Icon] = nivelStyle[av.nivel]
                    return (
                      <div className={`rounded-2xl border-2 p-5 ${cls}`} role="status">
                        <p className="text-xs font-bold tracking-wider uppercase">Resultado preliminar da triagem</p>
                        <p className="mt-1 flex items-start gap-2 text-xl font-extrabold">
                          <Icon size={26} aria-hidden="true" className="shrink-0" /> {av.titulo}
                        </p>
                        <p className="mt-2 text-body">{av.texto}</p>
                        <p className="mt-3 text-sm text-body">
                          {pessoas} {pessoas === 1 ? 'pessoa' : 'pessoas'} • renda estimada por pessoa: <strong>{brl(av.perCapita)}</strong>
                        </p>
                      </div>
                    )
                  })()}

                  <div className="rounded-2xl bg-gov-navy text-white p-6 text-center">
                    <p className="text-sm font-semibold text-white/80 uppercase tracking-wider">Número de Protocolo</p>
                    <p className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-wider font-mono">{registro.protocolo}</p>
                    <p className="mt-2 text-sm text-white/80">Guarde este número para acompanhar seu atendimento.</p>
                    <button onClick={copy} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gov-yellow hover:underline print:hidden">
                      <Copy size={15} aria-hidden="true" /> {copied ? 'Copiado!' : 'Copiar protocolo'}
                    </button>
                  </div>

                  <div>
                    <h3 className="font-bold text-lg text-gov-navy mb-3">Documentos para levar ao atendimento presencial</h3>
                    <ul className="space-y-2.5">
                      {documentosNecessarios(grupos).map((d) => (
                        <li key={d} className="flex gap-3 items-start">
                          <CheckCircle2 size={20} className="text-gov-green shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border-l-4 border-gov-green bg-gov-green-soft p-4 text-sm text-body">
                    <strong className="text-gov-green">Lembrete:</strong> este serviço é 100% gratuito. Nenhum servidor ou
                    intermediário pode cobrar valores para cadastrar ou liberar benefícios.
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 print:hidden">
                    <Button onClick={() => onAgendar(registro.protocolo)} className="flex-1">
                      <CalendarCheck size={20} aria-hidden="true" /> Agendar Atendimento no CRAS
                    </Button>
                    <Button variant="secondary" onClick={() => window.print()}>
                      <Printer size={20} aria-hidden="true" /> Imprimir
                    </Button>
                    <Button variant="ghost" onClick={() => onConsultar(registro.protocolo)}>
                      <FileSearch size={20} aria-hidden="true" /> Consultar
                    </Button>
                  </div>
                </div>
              )}

              {/* Navegação */}
              {step < 3 && (
                <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between gap-3">
                  {step > 0 ? (
                    <Button variant="ghost" onClick={back}>
                      <ArrowLeft size={20} aria-hidden="true" /> Voltar
                    </Button>
                  ) : (
                    <Button variant="ghost" onClick={onVoltarConfirmacao}>
                      <ArrowLeft size={20} aria-hidden="true" /> Voltar
                    </Button>
                  )}
                  <Button onClick={next}>
                    {step === 2 ? 'Gerar Protocolo' : 'Continuar'} <ArrowRight size={20} aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
          <p className="mt-4 text-center text-sm text-gray-600 print:hidden">
            O resultado é uma orientação preliminar. A inscrição é concluída no atendimento presencial no CRAS.
          </p>
        </div>
      </div>
    </>
  )
}
