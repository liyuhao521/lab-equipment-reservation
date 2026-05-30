import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 5000
});

// 请求拦截器（携带用户信息）
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.userInfo) {
      config.headers['X-User-Id'] = userStore.userInfo.userId;
      config.headers['X-User-Role'] = userStore.userInfo.role;
      // 新增：传递后端需要的x-role请求头（复用已有role值）
      config.headers['x-role'] = userStore.userInfo.role;
    }
    return config;
  },
  (err) => Promise.reject(err)
);

// 响应拦截器（统一错误处理）
service.interceptors.response.use(
  (res) => res.data,
  (err) => {
    ElMessage.error(err.response?.data?.message || '请求失败，请重试');
    return Promise.reject(err);
  }
);

export default service;