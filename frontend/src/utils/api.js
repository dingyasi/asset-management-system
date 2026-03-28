import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // 处理 blob 响应的错误
    if (error.config?.responseType === 'blob' && error.response?.data) {
      // 尝试将 blob 错误转换为文本
      if (error.response.data instanceof Blob) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const errorData = JSON.parse(reader.result);
            return Promise.reject(new Error(errorData.message || '请求失败'));
          } catch {
            return Promise.reject(new Error('请求失败'));
          }
        };
        reader.readAsText(error.response.data);
        return Promise.reject(new Error('请求失败'));
      }
    }
    const message = error.response?.data?.message || '请求失败';
    return Promise.reject(new Error(message));
  }
);

export default api;
