import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 30000,
});

export const datasetApi = {
  summary: () => api.get('/api/dataset/summary'),
  preview: (limit = 20) => api.get('/api/dataset/preview', { params: { limit } }),
  columns: () => api.get('/api/dataset/columns'),
  downloadCleaned: () => api.get('/api/dataset/cleaned/download', { responseType: 'blob' }),
};

export const modelApi = {
  train: (payload) => api.post('/api/model/train', payload, { timeout: 0 }), // training can take minutes
  list: () => api.get('/api/model/list'),
  metrics: () => api.get('/api/model/metrics'),
};

export const predictionApi = {
  predict: (payload) => api.post('/api/predict', payload),
  history: (search = '') => api.get('/api/predictions/history', { params: search ? { search } : {} }),
  remove: (id) => api.delete(`/api/predictions/${id}`),
};

export const analyticsApi = {
  overview: () => api.get('/api/analytics/overview'),
  performance: () => api.get('/api/analytics/performance'),
  featureImportance: () => api.get('/api/analytics/feature-importance'),
};

export const reportApi = {
  pdf: () => api.get('/api/reports/pdf', { responseType: 'blob' }),
  csv: () => api.get('/api/reports/csv', { responseType: 'blob' }),
};

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default api;
