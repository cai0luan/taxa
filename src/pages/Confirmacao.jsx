import { ArrowLeft, ArrowRight, ShieldCheck, FileText, CheckCircle2, BadgeCheck } from 'lucide-react'
import { Button } from '../components/ui'

const RESUMO = [
  ['Serviço', 'Pré-Cadastro Social (CadÚnico / Programas Sociais)'],
  ['Modalidade', 'Atendimento público gratuito'],
  ['Valor', 'R$ 0,00'],
  ['Forma de acesso', 'Digital (com agendamento presencial posterior)'],
  ['Próxima etapa', 'Preenchimento dos dados familiares'],
]

const DOCS = [
  'CPF ou Título de Eleitor do Responsável Familiar;',
  'Documento de identificação e CPF dos demais moradores da residência;',
  'Comprovante de residência atualizado (ou declaração de endereço).',
]

export default function Confirmacao({ aceite, setAceite, onVoltar, onContinuar }) {
  return (
    <div className="bg-gov-gray py-8 md:py-12">
      <div className="max-w-3xl mx-auto px-4">
        <section
          aria-labelledby="conf-titulo"
          className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
        >
          <div className="px-5 md:px-8 pt-5">
            <button
              onClick={onVoltar}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gov-blue hover:underline rounded"
            >
              <ArrowLeft size={16} aria-hidden="true" /> Voltar para a Página Inicial
            </button>
          </div>

          <div className="p-5 md:p-8 pt-5 md:pt-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-gov-green-soft text-gov-green px-4 py-1.5 text-xs sm:text-sm font-bold tracking-wide">
              <ShieldCheck size={16} aria-hidden="true" /> 100% GRATUITO — SEM TAXAS
            </span>
            <h1 id="conf-titulo" className="mt-4 text-3xl md:text-4xl font-extrabold text-gov-navy">
              Antes de começar seu pré-cadastro
            </h1>
            <p className="mt-2 text-lg text-body">
              Confira as informações sobre o serviço e prepare seus documentos para continuar.
            </p>

            {/* Bloco 1 — Resumo do atendimento */}
            <div className="mt-7 rounded-xl border border-gray-300 overflow-hidden">
              <div className="bg-gov-blue text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold tracking-wide text-sm uppercase">Resumo do Atendimento</h2>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white/90">
                  <BadgeCheck size={14} aria-hidden="true" /> Serviço público
                </span>
              </div>
              <dl className="divide-y divide-gray-200">
                {RESUMO.map(([k, v]) => (
                  <div key={k} className="grid sm:grid-cols-[180px_1fr] gap-1 sm:gap-4 px-5 py-3.5">
                    <dt className="text-sm font-semibold text-gray-600">{k}</dt>
                    <dd
                      className={
                        k === 'Valor'
                          ? 'text-2xl font-extrabold text-gov-green'
                          : 'font-semibold text-gov-navy'
                      }
                    >
                      {v}
                      {k === 'Valor' && <span className="sr-only"> (serviço gratuito, sem nenhuma cobrança)</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Bloco 2 — Checklist de documentos */}
            <div className="mt-6 rounded-xl bg-gov-blue-soft border-l-4 border-gov-blue p-5">
              <h2 className="flex items-center gap-2 font-bold text-gov-navy">
                <FileText size={20} className="text-gov-blue shrink-0" aria-hidden="true" />
                Para agilizar seu preenchimento, tenha em mãos:
              </h2>
              <ul className="mt-3 space-y-2">
                {DOCS.map((d) => (
                  <li key={d} className="flex gap-2.5 items-start text-body">
                    <CheckCircle2 size={18} className="text-gov-green shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Termo de ciência */}
            <label
              htmlFor="termo-ciencia"
              className={`mt-6 flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-colors ${
                aceite ? 'border-gov-green bg-gov-green-soft' : 'border-gray-300 hover:border-gov-blue'
              }`}
            >
              <input
                id="termo-ciencia"
                type="checkbox"
                checked={aceite}
                onChange={(e) => setAceite(e.target.checked)}
                required
                aria-describedby="termo-obs"
                className="w-5 h-5 mt-0.5 accent-[#168821] shrink-0"
              />
              <span className="text-body">
                Declaro que li as informações, estou ciente dos documentos necessários e confirmo saber que o
                pré-cadastro, a consulta de benefícios e o agendamento no CRAS são serviços 100% gratuitos.
              </span>
            </label>
            <p id="termo-obs" className="mt-2 text-sm text-gray-600">
              Confirmação obrigatória para continuar.
            </p>
          </div>

          {/* Ações */}
          <div className="px-5 md:px-8 py-5 border-t border-gray-200 bg-gov-gray flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
            <Button variant="secondary" onClick={onVoltar}>
              Voltar ao Início
            </Button>
            <Button onClick={onContinuar} disabled={!aceite} aria-disabled={!aceite}>
              Continuar para o Pré-Cadastro <ArrowRight size={20} aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
