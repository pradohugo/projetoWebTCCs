import api from './api';

const BASE = '/tccs';

/** Monta FormData quando o payload inclui um File; caso contrário retorna o objeto puro. */
function buildPayload(dados) {
  if (dados.arquivo instanceof File) {
    const form = new FormData();
    Object.entries(dados).forEach(([k, v]) => {
      if (v !== null && v !== undefined) form.append(k, v);
    });
    return { data: form, headers: { 'Content-Type': 'multipart/form-data' } };
  }
  return { data: dados, headers: {} };
}

const tccService = {
  listar:       (params)    => api.get(BASE, { params }).then(r => r.data),
  obter:        (id)        => api.get(`${BASE}/${id}/`).then(r => r.data),

  criar: (dados) => {
    const { data, headers } = buildPayload(dados);
    return api.post(`${BASE}/`, data, { headers }).then(r => r.data);
  },

  atualizar: (id, dados) => {
    const { data, headers } = buildPayload(dados);
    return api.put(`${BASE}/${id}/`, data, { headers }).then(r => r.data);
  },

  /** Envia apenas o arquivo PDF via PATCH (útil quando o restante já foi salvo). */
  uploadArquivo: (id, file) => {
    const form = new FormData();
    form.append('arquivo', file);
    return api.patch(`${BASE}/${id}/`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },

  excluir:      (id) => api.delete(`${BASE}/${id}/`),
  estatisticas: ()   => api.get(`${BASE}/estatisticas/`).then(r => r.data),
};

export default tccService;
