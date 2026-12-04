import { addBusinessDays } from './utils'

// Valor de referência do salário mínimo — atualize conforme o valor vigente.
export const SALARIO_MINIMO = 1621
// Linha de renda per capita de referência do Bolsa Família (atualize se houver reajuste).
export const LINHA_BOLSA_FAMILIA = 218

export const FAIXAS_RENDA = [
  { id: 'sem', label: 'Sem renda', valor: 0 },
  { id: 'ate500', label: 'Até R$ 500', valor: 500 },
  { id: 'ate1000', label: 'De R$ 501 a R$ 1.000', valor: 1000 },
  { id: 'ate2000', label: 'De R$ 1.001 a R$ 2.000', valor: 2000 },
  { id: 'ate3500', label: 'De R$ 2.001 a R$ 3.500', valor: 3500 },
  { id: 'ate5000', label: 'De R$ 3.501 a R$ 5.000', valor: 5000 },
  { id: 'acima', label: 'Acima de R$ 5.000', valor: 7000 },
]

export const MORADIA = [
  { id: 'propria', label: 'Própria' },
  { id: 'alugada', label: 'Alugada' },
  { id: 'cedida', label: 'Cedida / emprestada' },
  { id: 'ocupacao', label: 'Ocupação / área irregular' },
  { id: 'rua', label: 'Em situação de rua' },
  { id: 'outra', label: 'Outra situação' },
]

export const GRUPOS = [
  { id: 'gestante', label: 'Gestante ou nutriz' },
  { id: 'criancas', label: 'Crianças ou adolescentes (0 a 17 anos)' },
  { id: 'idosos', label: 'Idosos (60 anos ou mais)' },
  { id: 'pcd', label: 'Pessoa com deficiência (PcD)' },
]

// Unidades fictícias para demonstração
export const CRAS = [
  {
    id: 'centro', nome: 'CRAS Centro', endereco: 'Rua das Palmeiras, 120 – Centro',
    bairros: ['centro', 'vila operaria', 'santa luzia'], telefone: '(00) 3000-1001',
    horario: 'Seg a Sex, 8h às 17h',
  },
  {
    id: 'norte', nome: 'CRAS Zona Norte', endereco: 'Av. Brasil, 2.450 – Vila Nova',
    bairros: ['vila nova', 'jardim primavera', 'boa vista'], telefone: '(00) 3000-1002',
    horario: 'Seg a Sex, 8h às 17h',
  },
  {
    id: 'sul', nome: 'CRAS Zona Sul', endereco: 'Rua São José, 78 – Jardim das Flores',
    bairros: ['jardim das flores', 'sao jose', 'parque industrial'], telefone: '(00) 3000-1003',
    horario: 'Seg a Sex, 7h30 às 16h30',
  },
  {
    id: 'leste', nome: 'CRAS Zona Leste', endereco: 'Rua Esperança, 310 – Nova Esperança',
    bairros: ['nova esperanca', 'alto da serra', 'cidade nova'], telefone: '(00) 3000-1004',
    horario: 'Seg a Sex, 8h às 17h',
  },
]

export const HORARIOS = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00']

export function avaliarElegibilidade({ pessoas, faixa, grupos }) {
  const f = FAIXAS_RENDA.find((x) => x.id === faixa)
  const total = f ? f.valor : 0
  const perCapita = total / Math.max(1, pessoas)
  const temPrioritario = Object.values(grupos).some(Boolean)

  if (perCapita <= LINHA_BOLSA_FAMILIA) {
    return {
      nivel: 'alto',
      titulo: 'Perfil compatível com inscrição/atualização no CadÚnico',
      texto: 'A renda estimada por pessoa está dentro da faixa de referência do Bolsa Família. A concessão depende da análise oficial após o atendimento presencial no CRAS.',
      perCapita, total,
    }
  }
  if (perCapita <= SALARIO_MINIMO / 2) {
    return {
      nivel: 'medio',
      titulo: 'Perfil compatível com inscrição/atualização no CadÚnico',
      texto: 'A renda estimada por pessoa é de até meio salário mínimo. Sua família pode ter acesso a programas como Tarifa Social de Energia, isenções e outros benefícios municipais.',
      perCapita, total,
    }
  }
  if (total <= SALARIO_MINIMO * 3) {
    return {
      nivel: 'medio',
      titulo: 'Inscrição no CadÚnico possível pela renda familiar total',
      texto: 'A renda total da família é de até 3 salários mínimos, critério que permite a inscrição no Cadastro Único. A participação em cada programa segue regras próprias.',
      perCapita, total,
    }
  }
  return {
    nivel: 'baixo',
    titulo: temPrioritario ? 'Procure o CRAS para orientação personalizada' : 'Renda acima dos critérios de referência',
    texto: temPrioritario
      ? 'A renda informada está acima das faixas de referência, mas há membros em grupos prioritários. A equipe do CRAS pode avaliar outros serviços socioassistenciais.'
      : 'A renda informada está acima das faixas de referência do CadÚnico. Ainda assim, você pode buscar orientação gratuita no CRAS.',
    perCapita, total,
  }
}

export function documentosNecessarios(grupos) {
  const docs = [
    'CPF ou Título de Eleitor do Responsável Familiar (obrigatório)',
    'Documento de identificação de todos os moradores (RG, Certidão de Nascimento ou Casamento, CPF)',
    'Comprovante de residência recente (conta de água, luz ou declaração)',
    'Carteira de Trabalho e/ou comprovantes de renda (se houver)',
  ]
  if (grupos.criancas) docs.push('Declaração escolar das crianças e adolescentes e Caderneta de Vacinação')
  if (grupos.gestante) docs.push('Cartão da Gestante / Caderneta de Pré-natal')
  if (grupos.idosos) docs.push('Documento com foto dos idosos e comprovante de aposentadoria/pensão (se houver)')
  if (grupos.pcd) docs.push('Laudo médico ou documento que comprove a deficiência')
  return docs
}

// Registro de demonstração para a tela de consulta
export function registroDemo() {
  const base = new Date()
  base.setDate(base.getDate() - 20)
  const ag = addBusinessDays(base, 6)
  const done = addBusinessDays(ag, 4)
  return {
    protocolo: `PROT-${new Date().getFullYear()}-000123`,
    cpf: '12345678909',
    nome: 'Maria da Silva (Demonstração)',
    bairro: 'Centro',
    criadoEm: base.toISOString(),
    resultado: 'Perfil compatível com inscrição/atualização no CadÚnico',
    status: 'atualizado',
    agendamento: { crasId: 'centro', data: ag.toISOString(), hora: '09:30' },
    historico: [
      { data: base.toISOString(), titulo: 'Pré-cadastro realizado', desc: 'Triagem digital concluída no portal.' },
      { data: addBusinessDays(base, 1).toISOString(), titulo: 'Agendamento Confirmado', desc: 'Atendimento presencial marcado no CRAS Centro.' },
      { data: ag.toISOString(), titulo: 'Atendimento presencial realizado', desc: 'Documentos conferidos pela equipe técnica.' },
      { data: done.toISOString(), titulo: 'Cadastro Atualizado', desc: 'Dados incluídos no Cadastro Único. Acompanhe pelos canais oficiais.' },
    ],
  }
}
