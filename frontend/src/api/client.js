import axios from 'axios'

// Em desenvolvimento, o backend Django roda exposto em localhost:8000
// (ver docker-compose.yml). Pode ser sobrescrito via VITE_API_URL.
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
})

// Normaliza mensagens de erro do DRF (que variam de formato) em algo legível.
export function extrairMensagemErro(error) {
  const data = error?.response?.data
  if (!data) return error?.message || 'Não foi possível conectar à API.'
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  // DRF costuma devolver { campo: ["mensagem"] } em erros de validação
  const partes = []
  for (const [campo, valor] of Object.entries(data)) {
    const msg = Array.isArray(valor) ? valor.join(' ') : String(valor)
    partes.push(campo === 'non_field_errors' ? msg : `${campo}: ${msg}`)
  }
  return partes.length ? partes.join(' | ') : 'Erro ao processar a solicitação.'
}

// Monta um cliente CRUD genérico para um endpoint do DRF Router.
function criarRecurso(caminho) {
  return {
    listar: (params) => api.get(`/${caminho}/`, { params }).then((r) => r.data),
    obter: (id) => api.get(`/${caminho}/${id}/`).then((r) => r.data),
    criar: (dados) => api.post(`/${caminho}/`, dados).then((r) => r.data),
    atualizar: (id, dados) => api.put(`/${caminho}/${id}/`, dados).then((r) => r.data),
    atualizarParcial: (id, dados) => api.patch(`/${caminho}/${id}/`, dados).then((r) => r.data),
    remover: (id) => api.delete(`/${caminho}/${id}/`),
  }
}

export const unidadesApi = criarRecurso('unidades-academicas')
export const departamentosApi = criarRecurso('departamentos')
export const cursosApi = criarRecurso('cursos')
export const alunosApi = criarRecurso('alunos')
export const professoresApi = criarRecurso('professores')

const tccsBase = criarRecurso('tccs')
export const tccsApi = {
  ...tccsBase,
  estatisticas: () => api.get('/tccs/estatisticas/').then((r) => r.data),
  // TCC tem upload de arquivo -> precisa de multipart/form-data.
  criarComArquivo: (formData) =>
    api.post('/tccs/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  atualizarComArquivo: (id, formData) =>
    api.patch(`/tccs/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
}

// Resolve a URL absoluta de um arquivo de mídia retornado pela API
// (o DRF devolve caminhos como "/media/tccs/arquivo.pdf").
export function urlArquivo(caminho) {
  if (!caminho) return null
  if (caminho.startsWith('http')) return caminho
  const origem = new URL(API_BASE_URL).origin
  return `${origem}${caminho}`
}
