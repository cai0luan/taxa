import { useEffect, useState } from 'react'
import { TopBar, Header, Footer } from './components/Layout'
import Home from './pages/Home'
import Triagem, { WIZARD_INICIAL } from './pages/Triagem'
import Confirmacao from './pages/Confirmacao'
import Agendamento from './pages/Agendamento'
import Consulta from './pages/Consulta'
import { registroDemo } from './lib/data'

export default function App() {
  const [page, setPage] = useState('inicio')
  const [contrast, setContrast] = useState(false)
  const [fontScale, setFontScale] = useState(1)
  // "Banco de dados" em memória: os dados nunca saem do navegador.
  const [registros, setRegistros] = useState(() => [registroDemo()])
  const [atual, setAtual] = useState(null) // protocolo em andamento
  const [consultaInicial, setConsultaInicial] = useState('')
  // Termo de ciência de gratuidade e dados do wizard ficam aqui para sobreviver à navegação
  const [aceite, setAceite] = useState(false)
  const [wizard, setWizard] = useState(WIZARD_INICIAL)

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale * 100}%`
  }, [fontScale])

  const go = (id) => {
    if (id === 'programas' || id === 'faq') {
      setPage('inicio')
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50)
      return
    }
    // Todo acesso ao pré-cadastro passa antes pela tela de confirmação de gratuidade
    if (id === 'triagem' && !aceite) id = 'confirmacao'
    setPage(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const salvarRegistro = (reg) =>
    setRegistros((rs) => {
      const i = rs.findIndex((r) => r.protocolo === reg.protocolo)
      if (i === -1) return [...rs, reg]
      const copy = [...rs]
      copy[i] = reg
      return copy
    })

  const consultar = (protocolo) => {
    setConsultaInicial(protocolo)
    go('consulta')
  }

  return (
    <div className={`min-h-screen flex flex-col ${contrast ? 'hc' : ''}`}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-gov-yellow text-gov-navy font-bold px-4 py-2 rounded"
      >
        Ir para o conteúdo principal
      </a>
      <TopBar contrast={contrast} setContrast={setContrast} fontScale={fontScale} setFontScale={setFontScale} />
      <Header page={page} go={go} />
      <main id="conteudo" className="flex-1" tabIndex={-1}>
        {page === 'inicio' && <Home go={go} />}
        {page === 'confirmacao' && (
          <Confirmacao
            aceite={aceite}
            setAceite={setAceite}
            onVoltar={() => go('inicio')}
            onContinuar={() => {
              if (!aceite) return
              if (!wizard.registro) setWizard((w) => ({ ...w, step: 0 }))
              setPage('triagem')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
        {page === 'triagem' && (
          <Triagem
            wizard={wizard}
            setWizard={setWizard}
            onVoltarConfirmacao={() => { setPage('confirmacao'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            registros={registros}
            salvar={salvarRegistro}
            onAgendar={(p) => { setAtual(p); go('agendar') }}
            onConsultar={consultar}
          />
        )}
        {page === 'agendar' && (
          <Agendamento
            registros={registros}
            salvar={salvarRegistro}
            protocoloAtual={atual}
            setProtocoloAtual={setAtual}
            go={go}
            onConsultar={consultar}
          />
        )}
        {page === 'consulta' && (
          <Consulta registros={registros} inicial={consultaInicial} go={go} onAgendar={(p) => { setAtual(p); go('agendar') }} />
        )}
      </main>
      <Footer go={go} />
    </div>
  )
}
