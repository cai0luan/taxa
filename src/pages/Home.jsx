import { useState } from 'react'
import {
  ShieldCheck, Lock, HeartHandshake, ArrowRight, FileSearch, ShieldAlert, ClipboardList,
  CalendarCheck, LineChart, ChevronDown, BadgeCheck, Users, Wallet, Zap, Flame, HandHeart, Baby,
} from 'lucide-react'
import { Button } from '../components/ui'

function HeroIllustration() {
  return (
    <svg viewBox="0 0 420 300" className="illus w-full h-auto" role="img" aria-label="Ilustração de família sendo acolhida por uma atendente do CRAS">
      <rect x="0" y="0" width="420" height="300" rx="20" fill="#E8F0FC" />
      <circle cx="350" cy="60" r="34" fill="#FFCD07" opacity=".35" />
      <rect x="30" y="196" width="360" height="16" rx="8" fill="#0C326F" />
      <rect x="50" y="212" width="12" height="60" fill="#0C326F" />
      <rect x="358" y="212" width="12" height="60" fill="#0C326F" />
      {/* atendente */}
      <circle cx="310" cy="112" r="24" fill="#8D5524" />
      <path d="M286 104c2-22 46-22 48 0-8-8-40-8-48 0z" fill="#2B1B10" />
      <path d="M272 196c0-38 18-58 38-58s38 20 38 58z" fill="#1351B4" />
      <rect x="296" y="150" width="28" height="18" rx="3" fill="#fff" />
      <rect x="300" y="155" width="12" height="3" fill="#168821" />
      {/* notebook */}
      <path d="M226 160h56l-6 36h-56z" fill="#5f6b7a" />
      <rect x="214" y="192" width="72" height="6" rx="2" fill="#3a4452" />
      {/* mãe */}
      <circle cx="120" cy="104" r="24" fill="#C68642" />
      <path d="M94 108c-4-34 54-38 52-2-6-12-40-14-52 2z" fill="#3B2314" />
      <path d="M80 196c0-42 18-64 40-64s40 22 40 64z" fill="#168821" />
      {/* criança */}
      <circle cx="182" cy="140" r="17" fill="#E0AC69" />
      <path d="M165 138c0-22 34-22 34 0-6-6-28-6-34 0z" fill="#3B2314" />
      <path d="M164 196c0-26 8-40 18-40s18 14 18 40z" fill="#FFCD07" />
      {/* idoso */}
      <circle cx="44" cy="126" r="18" fill="#A0522D" />
      <path d="M28 120c4-16 28-16 32 0-8-4-24-4-32 0z" fill="#ddd" />
      <path d="M22 196c0-32 10-50 22-50s22 18 22 50z" fill="#0C326F" />
      <path d="M200 70c-6-10 8-18 14-8 6-10 20-2 14 8l-14 14z" fill="#E52207" opacity=".85" />
    </svg>
  )
}

const PROGRAMAS = [
  { icon: ClipboardList, t: 'Cadastro Único (CadÚnico)', d: 'Porta de entrada para os programas sociais. Identifica famílias de baixa renda para acesso a benefícios.' },
  { icon: Wallet, t: 'Bolsa Família', d: 'Transferência de renda para famílias em situação de pobreza, com acompanhamento de saúde e educação.' },
  { icon: HandHeart, t: 'BPC / LOAS', d: 'Benefício de Prestação Continuada para idosos a partir de 65 anos e pessoas com deficiência de baixa renda.' },
  { icon: Zap, t: 'Tarifa Social de Energia', d: 'Desconto na conta de luz para famílias inscritas no CadÚnico que atendem aos critérios de renda.' },
  { icon: Flame, t: 'Auxílio Gás', d: 'Apoio para a compra do botijão de gás de cozinha para famílias de baixa renda inscritas no CadÚnico.' },
  { icon: Baby, t: 'Benefícios Eventuais', d: 'Apoio municipal em situações de nascimento, morte, vulnerabilidade temporária e calamidade.' },
]

const FAQ = [
  {
    q: 'Quais documentos preciso levar ao CRAS?',
    a: 'O Responsável Familiar deve levar CPF ou Título de Eleitor. Para os demais moradores, leve qualquer documento de identificação (RG, CPF, Certidão de Nascimento ou Casamento, Carteira de Trabalho). Leve também um comprovante de residência recente e, se houver, comprovantes de renda.',
  },
  {
    q: 'Quem pode se inscrever no CadÚnico?',
    a: 'Famílias com renda mensal de até meio salário mínimo por pessoa, ou com renda total de até três salários mínimos. Pessoas que vivem sozinhas e pessoas em situação de rua também podem ser cadastradas.',
  },
  {
    q: 'De quanto em quanto tempo devo atualizar meu cadastro?',
    a: 'O cadastro deve ser atualizado sempre que houver mudança na família (nascimento, mudança de endereço, emprego, renda) ou, no máximo, a cada 2 anos. Cadastros desatualizados podem ter benefícios bloqueados.',
  },
  {
    q: 'O pré-cadastro online garante o benefício?',
    a: 'Não. A triagem online é apenas uma orientação preliminar. A inscrição só é concluída no atendimento presencial no CRAS, e a concessão de cada benefício depende de análise pelos órgãos responsáveis.',
  },
  {
    q: 'Alguém me pediu dinheiro para liberar meu benefício. O que faço?',
    a: 'Não pague! Trata-se de golpe. Nenhum órgão público cobra taxa, Pix ou boleto para cadastrar, atualizar ou liberar benefícios sociais. Denuncie pela Ouvidoria 156 ou procure a delegacia mais próxima.',
  },
  {
    q: 'Quais são os canais oficiais de atendimento?',
    a: 'Os CRAS do município, a Ouvidoria 156, o aplicativo oficial do CadÚnico e os canais oficiais do Governo Federal (domínios terminados em .gov.br). Desconfie de links recebidos por mensagem.',
  },
]

function FaqItem({ item, i }) {
  const [open, setOpen] = useState(i === 0)
  return (
    <div className="border border-gray-200 rounded-xl bg-white">
      <h3>
        <button
          className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-semibold text-gov-navy"
          aria-expanded={open}
          aria-controls={`faq-${i}`}
          id={`faq-btn-${i}`}
          onClick={() => setOpen((o) => !o)}
        >
          {item.q}
          <ChevronDown size={20} aria-hidden="true" className={`shrink-0 text-gov-blue transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      {open && (
        <div id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className="px-5 pb-5 text-body leading-relaxed">
          {item.a}
        </div>
      )}
    </div>
  )
}

export default function Home({ go }) {
  return (
    <>
      {/* HERO */}
      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-gov-green-soft text-gov-green px-4 py-1.5 text-xs sm:text-sm font-bold tracking-wide">
              <BadgeCheck size={16} aria-hidden="true" /> SERVIÇO PÚBLICO 100% GRATUITO • NUNCA PAGUE TAXAS
            </span>
            <h1 className="mt-5 text-4xl md:text-5xl font-extrabold text-gov-navy leading-tight">
              Acesso Simplificado aos Programas Sociais e CadÚnico
            </h1>
            <p className="mt-5 text-lg text-body leading-relaxed">
              Verifique se sua família atende aos requisitos, atualize seus dados e agende seu atendimento presencial no CRAS
              sem filas — tudo de forma gratuita, segura e sem intermediários.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                [ShieldCheck, '100% Gratuito e Oficial'],
                [Lock, 'Proteção de Dados LGPD'],
                [HeartHandshake, 'Atendimento Humanizado nos CRAS'],
              ].map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-3 font-semibold text-gov-navy">
                  <span className="grid place-items-center w-9 h-9 rounded-full bg-gov-green-soft text-gov-green">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button onClick={() => go('triagem')}>
                Verificar Elegibilidade <ArrowRight size={20} aria-hidden="true" />
              </Button>
              <Button variant="secondary" onClick={() => go('consulta')}>
                <FileSearch size={20} aria-hidden="true" /> Consultar Meu Protocolo
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-white border border-gray-200 shadow-xl p-4 sm:p-6">
              <HeroIllustration />
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[['4', 'Unidades CRAS'], ['0', 'Taxas cobradas'], ['100%', 'Online + presencial']].map(([n, l]) => (
                  <div key={l} className="rounded-xl bg-gov-gray py-3">
                    <p className="text-2xl font-extrabold text-gov-blue">{n}</p>
                    <p className="text-xs text-gray-600 font-medium">{l}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -top-4 -left-2 sm:-left-6 rounded-2xl bg-white border-2 border-gov-green shadow-lg px-4 py-3 flex items-center gap-2">
              <ShieldCheck className="text-gov-green" size={24} aria-hidden="true" />
              <p className="leading-tight">
                <span className="block text-xs font-extrabold text-gov-green tracking-wider">CANAL OFICIAL</span>
                <span className="block text-sm font-semibold text-gov-navy">Sem Intermediários</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ALERTA DE SEGURANÇA */}
      <section aria-labelledby="alerta-titulo" className="bg-gov-gray py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="rounded-2xl border-l-8 border-gov-yellow bg-[#FFF8DB] p-5 md:p-6 flex gap-4 items-start">
            <ShieldAlert size={36} className="text-[#7A5B00] shrink-0" aria-hidden="true" />
            <div>
              <h2 id="alerta-titulo" className="font-extrabold text-gov-navy text-lg">Atenção: proteja-se contra golpes</h2>
              <p className="mt-1 text-body leading-relaxed">
                O cadastro e a consulta de benefícios sociais são <strong>totalmente gratuitos</strong>. O poder público{' '}
                <strong>nunca cobra taxas via Pix ou boleto</strong> para liberar benefícios. Se alguém pedir dinheiro, denuncie
                pela Ouvidoria <strong>156</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section aria-labelledby="como-titulo" className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-gov-blue font-semibold uppercase tracking-wider text-sm">Passo a passo</p>
          <h2 id="como-titulo" className="text-3xl font-extrabold text-gov-navy mt-1">Como funciona</h2>
          <ol className="mt-10 grid md:grid-cols-3 gap-6">
            {[
              [ClipboardList, '01', 'Triagem Digital', 'Responda a perguntas simples sobre composição familiar e renda.', 'triagem'],
              [CalendarCheck, '02', 'Agendamento no CRAS', 'Escolha a unidade mais próxima e o melhor horário para levar seus documentos.', 'agendar'],
              [LineChart, '03', 'Acompanhamento', 'Consulte o andamento do seu protocolo online pelo CPF.', 'consulta'],
            ].map(([Icon, n, t, d, target]) => (
              <li key={n} className="relative rounded-2xl border border-gray-200 bg-gov-gray p-6 hover:border-gov-blue transition-colors">
                <span className="absolute top-5 right-6 text-5xl font-extrabold text-gov-blue/15" aria-hidden="true">{n}</span>
                <span className="grid place-items-center w-12 h-12 rounded-xl bg-gov-blue text-white">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-gov-navy">
                  <span className="sr-only">Etapa {n}: </span>{t}
                </h3>
                <p className="mt-2 text-body">{d}</p>
                <button onClick={() => go(target)} className="mt-4 inline-flex items-center gap-1 font-semibold text-gov-blue hover:underline">
                  Acessar <ArrowRight size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROGRAMAS */}
      <section id="programas" aria-labelledby="prog-titulo" className="bg-gov-gray py-16 scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-gov-blue font-semibold uppercase tracking-wider text-sm">Programas sociais</p>
          <h2 id="prog-titulo" className="text-3xl font-extrabold text-gov-navy mt-1">Benefícios acessados pelo CadÚnico</h2>
          <p className="mt-2 text-body max-w-3xl">
            A inscrição no Cadastro Único é gratuita e é o primeiro passo para participar destes e de outros programas.
          </p>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROGRAMAS.map((p) => (
              <article key={p.t} className="rounded-2xl bg-white border border-gray-200 p-6">
                <span className="grid place-items-center w-11 h-11 rounded-xl bg-gov-blue-soft text-gov-blue">
                  <p.icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold text-lg text-gov-navy">{p.t}</h3>
                <p className="mt-1.5 text-body text-[0.95rem] leading-relaxed">{p.d}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-gov-green">
                  <BadgeCheck size={14} aria-hidden="true" /> GRATUITO
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-titulo" className="bg-white py-16 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-4">
          <p className="text-gov-blue font-semibold uppercase tracking-wider text-sm text-center">Dúvidas</p>
          <h2 id="faq-titulo" className="text-3xl font-extrabold text-gov-navy mt-1 text-center">Perguntas Frequentes</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f, i) => <FaqItem key={f.q} item={f} i={i} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gov-blue py-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
          <div className="flex items-center gap-4">
            <Users size={40} aria-hidden="true" className="shrink-0" />
            <div>
              <h2 className="text-2xl font-extrabold">Comece agora, é rápido e gratuito</h2>
              <p className="text-white/90">A triagem leva cerca de 3 minutos.</p>
            </div>
          </div>
          <button onClick={() => go('triagem')} className="rounded-full bg-white text-gov-blue hover:bg-gov-yellow hover:text-gov-navy font-bold px-7 py-3 transition-colors">
            Iniciar Pré-Cadastro Gratuito
          </button>
        </div>
      </section>
    </>
  )
}
