import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';

// 创建axios实例，使用环境变量配置baseURL（需确保.env.development中配置正确）
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api', // 默认为'/api'，兼容未配置环境变量的情况
  timeout: 5000 // 超时时间5秒
});

// 请求拦截器：登录前无用户信息，不会添加headers，不影响登录
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    // 仅当用户已登录（存在userInfo）时才添加身份头信息
    if (userStore && userStore.userInfo) {
      config.headers['X-User-Id'] = userStore.userInfo.userId;
      config.headers['X-User-Role'] = userStore.userInfo.role;
    }
    return config;
  },
  (err) => {
    console.error('请求拦截器错误：', err);
    return Promise.reject(err);
  }
);

// 响应拦截器：显示详细错误信息，便于排查问题
service.interceptors.response.use(
  (res) => {
    // 直接返回后端数据（忽略axios封装的外层结构）
    return res.data;
  },
  (err) => {
    // 打印完整错误信息到控制台（关键排查依据）
    console.log('===== 请求错误详情 =====');
    console.log('请求地址：', err.config?.url);
    console.log('状态码：', err.response?.status);
    console.log('后端返回：', err.response?.data);
    console.log('错误信息：', err.message);
    console.log('========================');

    // 给用户显示具体错误提示
    let errorMsg = '请求失败，请重试';
    if (err.response) {
      // 后端有响应（如404、500等）
      errorMsg = `${err.response.status}错误：${err.response.data?.message || '服务器处理失败'}`;
    } else if (err.message.includes('timeout')) {
      // 超时错误
      errorMsg = '请求超时，请检查网络';
    } else if (err.message.includes('Network Error')) {
      // 网络错误（后端未启动或跨域）
      errorMsg = '网络错误，无法连接服务器';
    }
    ElMessage.error(errorMsg);

    return Promise.reject(err);
  }
);

export default service;