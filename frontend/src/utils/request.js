import axios from 'axios';

// 创建axios实例（配置基础路径、超时等）
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api', // 接口基础路径（可通过环境变量配置）
  timeout: 5000, // 请求超时时间
});

// 请求拦截器：添加token等公共逻辑
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理错误（如token过期、网络异常等）
service.interceptors.response.use(
  (response) => {
    return response.data; // 直接返回响应体数据
  },
  (error) => {
    if (error.response) {
      // 根据状态码做不同处理
      switch (error.response.status) {
        case 401:
          // 未授权：清除token并跳转到登录页
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          // 权限不足
          alert('权限不足，请联系管理员');
          break;
        default:
          alert(error.response.data.message || '接口请求失败');
      }
    } else {
      alert('网络异常，请检查网络连接');
    }
    return Promise.reject(error);
  }
);

export default service;