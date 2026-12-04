import { useState } from 'react'
import {
  Contrast, AArrowUp, AArrowDown, Eye, Menu, X, Landmark, BadgeCheck, Phone,
  Accessibility, FileSearch, CalendarCheck, Home, Users,
} from 'lucide-react'

const NAV = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'programas', label: 'Programas', icon: Users },
  { id: 'agendar', label: 'Agendar CRAS', icon: CalendarCheck },
  { id: 'consulta', label: 'Consultar Protocolo', icon: FileSearch },
]

export function TopBar({ contrast, setContrast, fontScale, setFontScale }) {
  return (
    <div className="bg-gov-navy text-white text-sm print:hidden">
      <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-medium">
          <BadgeCheck size={16} className="text-gov-yellow" aria-hidden="true" />
          Portal de Assistência Social <span className="text-gov-yellow">•</span> Serviço 100% Gratuito
        </p>
        <div className="flex items-center gap-1" role="group" aria-label="Recursos de acessibilidade">
          <a href="#transparencia" className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10">
            <Eye size={15} aria-hidden="true" /> Transparência
          </a>
          <span className="hidden sm:block w-px h-4 bg-white/30 mx-1" aria-hidden="true" />
          <button
            onClick={() => setFontScale((s) => Math.max(0.875, +(s - 0.125).toFixed(3)))}
            className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10"
            aria-label="Diminuir tamanho do texto"
            disabled={fontScale <= 0.875}
          >
            <AArrowDown size={17} aria-hidden="true" /> A-
          </button>
          <button
            onClick={() => setFontScale(1)}
            className="px-2 py-1 rounded hover:bg-white/10"
            aria-label="Tamanho de texto padrão"
          >
            A
          </button>
          <button
            onClick={() => setFontScale((s) => Math.min(1.375, +(s + 0.125).toFixed(3)))}
            className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10"
            aria-label="Aumentar tamanho do texto"
            disabled={fontScale >= 1.375}
          >
            <AArrowUp size={17} aria-hidden="true" /> A+
          </button>
          <button
            onClick={() => setContrast((c) => !c)}
            aria-pressed={contrast}
            className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10"
          >
            <Contrast size={16} aria-hidden="true" /> Alto Contraste
          </button>
        </div>
      </div>
    </div>
  )
}

export function Header({ page, go }) {
  const [open, setOpen] = useState(false)
  const nav = (id) => {
    go(id)
    setOpen(false)
  }
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm print:hidden">
      <div className="h-1 flex" aria-hidden="true">
        <span className="flex-1 bg-gov-green" />
        <span className="flex-1 bg-gov-yellow" />
        <span className="flex-1 bg-gov-blue" />
      </div>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <button onClick={() => nav('inicio')} className="flex items-center gap-3 text-left" aria-label="Ir para a página inicial">
          <span className="grid place-items-center w-11 h-11 rounded-xl bg-gov-blue text-white shrink-0">
            <Landmark size={24} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block font-extrabold text-gov-navy text-lg">Portal Social Cidadão</span>
            <span className="block text-sm text-gray-600">Assistência &amp; Benefícios</span>
          </span>
        </button>

        <nav aria-label="Navegação principal" className="hidden xl:flex items-center gap-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => nav(n.id)}
              aria-current={page === n.id ? 'page' : undefined}
              className={`px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                page === n.id ? 'text-gov-blue bg-gov-blue-soft' : 'text-gov-navy hover:text-gov-blue hover:bg-gov-gray'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => nav('triagem')}
            className="hidden md:inline-flex whitespace-nowrap rounded-full bg-gov-blue hover:bg-gov-blue-dark text-white font-semibold px-5 py-2.5 transition-colors"
          >
            Iniciar Pré-Cadastro Gratuito
          </button>
          <button
            className="xl:hidden p-2 rounded-lg text-gov-navy hover:bg-gov-gray"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Menu móvel" className="xl:hidden border-t border-gray-200 bg-white">
          <ul className="max-w-6xl mx-auto px-4 py-3 space-y-1">
            {NAV.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => nav(n.id)}
                  aria-current={page === n.id ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium ${
                    page === n.id ? 'bg-gov-blue-soft text-gov-blue' : 'text-gov-navy hover:bg-gov-gray'
                  }`}
                >
                  <n.icon size={20} aria-hidden="true" /> {n.label}
                </button>
              </li>
            ))}
            <li className="pt-2">
              <button
                onClick={() => nav('triagem')}
                className="w-full rounded-full bg-gov-blue text-white font-semibold px-5 py-3"
              >
                Iniciar Pré-Cadastro Gratuito
              </button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}

export function Footer({ go }) {
  const cols = [
    {
      t: 'Assistência Social',
      l: [['Programas Sociais', 'programas'], ['Cadastro Único (CadÚnico)', 'programas'], ['Unidades CRAS', 'agendar'], ['Benefícios Eventuais', 'programas']],
    },
    {
      t: 'Serviços ao Cidadão',
      l: [['Pré-Cadastro Gratuito', 'triagem'], ['Agendar Atendimento', 'agendar'], ['Consultar Protocolo', 'consulta'], ['Perguntas Frequentes', 'faq']],
    },
    {
      t: 'Transparência & LGPD',
      id: 'transparencia',
      l: [['Política de Privacidade', null], ['Lei Geral de Proteção de Dados', null], ['Portal da Transparência', null], ['Acesso à Informação', null]],
    },
  ]
  return (
    <footer className="bg-gov-navy text-white mt-auto print:hidden">
      <div className="max-w-6xl mx-auto px-4 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {cols.map((c) => (
          <div key={c.t} id={c.id}>
            <h2 className="font-bold text-lg mb-4 pb-2 border-b border-white/20">{c.t}</h2>
            <ul className="space-y-2.5 text-white/85">
              {c.l.map(([label, target]) => (
                <li key={label}>
                  <button
                    onClick={() => target && go(target)}
                    className="hover:text-gov-yellow hover:underline text-left"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="font-bold text-lg mb-4 pb-2 border-b border-white/20">Ouvidoria 156</h2>
          <p className="flex items-center gap-2 text-2xl font-extrabold text-gov-yellow">
            <Phone size={22} aria-hidden="true" /> 156
          </p>
          <p className="text-white/85 mt-2 text-sm">
            Ligação gratuita. Denúncias de cobrança indevida, reclamações e sugestões. Seg a Sex, 8h às 18h.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm">
            <Accessibility size={18} aria-hidden="true" /> Site acessível • WCAG 2.1 AA
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="max-w-6xl mx-auto px-4 py-5 text-sm text-white/70 flex flex-col md:flex-row gap-2 justify-between">
          <p>© {new Date().getFullYear()} Secretaria Municipal de Assistência Social. Todos os serviços deste portal são gratuitos.</p>
          <p>Ambiente de demonstração: os dados digitados ficam apenas no seu navegador.</p>
        </div>
      </div>
    </footer>
  )
}
