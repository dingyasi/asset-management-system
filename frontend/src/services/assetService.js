import api from '../utils/api';

export const getAssets = (params) => api.get('/assets', { params });

export const getAsset = (id) => api.get(`/assets/${id}`);

export const createAsset = (data) => api.post('/assets', data);

export const updateAsset = (id, data) => api.put(`/assets/${id}`, data);

export const deleteAsset = (id) => api.delete(`/assets/${id}`);

export const getStats = () => api.get('/assets/stats/overview');

export const getCategories = () => api.get('/assets/meta/categories');

export const getStatuses = () => api.get('/assets/meta/statuses');

export const exportExcel = async (params) => {
  // 构建查询字符串
  const queryString = new URLSearchParams(params).toString();

  // 使用完整后端地址
  const url = `http://localhost:3001/api/assets/export/excel?${queryString}&_t=${Date.now()}`;

  // 使用 fetch + blob 方式下载，避免跨域问题
  const response = await fetch(url, {
    method: 'GET',
    mode: 'cors'
  });
  
  if (!response.ok) {
    throw new Error('导出失败: ' + response.status);
  }
  
  const blob = await response.blob();
  
  if (blob.size === 0) {
    throw new Error('下载的文件为空');
  }
  
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'assets.xlsx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(downloadUrl);
};
