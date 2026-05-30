import request from '@/utils/request';
import { useUserStore } from '@/stores/user'; // 引入用户状态管理

// 获取待审核用户列表
export const getPendingUsers = async () => {
  const userStore = useUserStore();
  return request.get('/admin/pending-users', {
    headers: {
      'x-role': userStore.userInfo?.role // 携带管理员角色头（后端验证）
    }
  });
};

// 审核通过用户
export const approveUser = async (userId) => {
  const userStore = useUserStore();
  return request.post(`/admin/approve/${userId}`, {}, {
    headers: {
      'x-role': userStore.userInfo?.role
    }
  });
};

// 审核驳回用户
export const rejectUser = async (userId) => {
  const userStore = useUserStore();
  return request.post(`/admin/reject/${userId}`, {}, {
    headers: {
      'x-role': userStore.userInfo?.role
    }
  });
};