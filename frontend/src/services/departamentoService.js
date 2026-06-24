import api from './api';

const BASE = '/departamentos';

const departamentoService = {
  listar:    ()            => api.get(BASE).then(r => r.data),
  obter:     (id)          => api.get(`${BASE}/${id}/`).then(r => r.data),
  criar:     (dados)       => api.post(`${BASE}/`, dados).then(r => r.data),
  atualizar: (id, dados)   => api.put(`${BASE}/${id}/`, dados).then(r => r.data),
  excluir:   (id)          => api.delete(`${BASE}/${id}/`),
};

export default departamentoService;
