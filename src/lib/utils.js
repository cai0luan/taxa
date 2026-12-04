// ---------- Máscaras ----------
export const onlyDigits = (v = '') => v.replace(/\D/g, '')

export const maskCPF = (v) => {
  const d = onlyDigits(v).slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export const maskPhone = (v) => {
  const d = onlyDigits(v).slice(0, 11)
  if (!d) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const maskCEP = (v) => {
  const d = onlyDigits(v).slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

export const maskDate = (v) => {
  const d = onlyDigits(v).slice(0, 8)
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`
  return d
}

export const maskProtocol = (v) => {
  const d = onlyDigits(v.replace(/^PROT-?/i, '')).slice(0, 10)
  if (!d) return v.toUpperCase().startsWith('P') ? 'PROT-' : ''
  if (d.length <= 4) return `PROT-${d}`
  return `PROT-${d.slice(0, 4)}-${d.slice(4)}`
}

// Oculta parte do CPF ao exibir (boa prática LGPD)
export const hideCPF = (cpf) => {
  const d = onlyDigits(cpf)
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : cpf
}

// ---------- Validações ----------
export const isValidCPF = (v) => {
  const c = onlyDigits(v)
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false
  const calc = (len) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(c[i]) * (len + 1 - i)
    const r = (sum * 10) % 11
    return r === 10 ? 0 : r
  }
  return calc(9) === Number(c[9]) && calc(10) === Number(c[10])
}

export const parseDateBR = (v) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v)
  if (!m) return null
  const [, dd, mm, yyyy] = m.map(Number)
  const dt = new Date(yyyy, mm - 1, dd)
  if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return null
  return dt
}

export const ageFrom = (dt) => {
  const now = new Date()
  let a = now.getFullYear() - dt.getFullYear()
  const m = now.getMonth() - dt.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < dt.getDate())) a--
  return a
}

// ---------- Datas ----------
const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export const fmtDate = (d) => new Date(d).toLocaleDateString('pt-BR')
export const fmtDateTime = (d) =>
  new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
export const fmtLong = (d) => {
  const x = new Date(d)
  const s = x.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}
export const weekShort = (d) => WEEK[new Date(d).getDay()]
export const dayMonth = (d) => {
  const x = new Date(d)
  return `${String(x.getDate()).padStart(2, '0')} ${MONTHS[x.getMonth()]}`
}

export const nextBusinessDays = (n = 10) => {
  const out = []
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d))
  }
  return out
}

export const addBusinessDays = (date, n) => {
  const d = new Date(date)
  let c = 0
  while (c < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) c++
  }
  return d
}

// ---------- Protocolo ----------
export const genProtocol = (existing = []) => {
  const year = new Date().getFullYear()
  let p
  do {
    p = `PROT-${year}-${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`
  } while (existing.includes(p))
  return p
}

// Hash simples e determinístico (para simular disponibilidade de horários)
export const hash = (s) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export const normalize = (s = '') =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
