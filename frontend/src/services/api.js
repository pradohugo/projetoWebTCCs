import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

// ── Interceptor de resposta: tratamento global de erros ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Erro vindo do servidor
      const { status, data } = error.response;
      let message = `Erro ${status}`;

      if (data) {
        if (typeof data === 'string') {
          message = data;
        } else if (data.detail) {
          message = data.detail;
        } else {
          // DRF retorna erros por campo: { campo: ["msg"] }
          const fieldErrors = Object.entries(data)
            .map(([field, msgs]) => {
              const label = field === 'non_field_errors' ? '' : `${field}: `;
              const msg = Array.isArray(msgs) ? msgs.join(', ') : msgs;
              return `${label}${msg}`;
            })
            .join(' | ');
          if (fieldErrors) message = fieldErrors;
        }
      }

      return Promise.reject(new Error(message));
    } else if (error.request) {
      return Promise.reject(
        new Error('Sem resposta do servidor. Verifique sua conexão.')
      );
    }
    return Promise.reject(error);
  }
);

export default api;
