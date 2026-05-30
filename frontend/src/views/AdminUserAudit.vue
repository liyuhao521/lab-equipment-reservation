<template>
  <div class="audit-container">
    <el-card>
      <div slot="header">
        <h2>用户注册审核</h2>
      </div>
      <el-table 
        :data="pendingUsers" 
        border 
        style="width: 100%; margin-bottom: 20px"
        empty-text="当前无待审核用户"
      >
        <el-table-column prop="user_id" label="ID" width="80" />
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column prop="real_name" label="真实姓名" min-width="120" />
        <el-table-column prop="role" label="角色" :formatter="formatRole" width="80" />
        <el-table-column prop="create_time" label="注册时间" min-width="160" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button 
              type="success" 
              size="small" 
              @click="handleApprove(scope.row.user_id)"
              icon="Check"
            >
              通过
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleReject(scope.row.user_id)"
              icon="Close"
              style="margin-left: 8px"
            >
              驳回
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getPendingUsers, approveUser, rejectUser } from '@/api/admin';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();
const pendingUsers = ref([]);

const formatRole = (row) => {
  return row.role === 'student' ? '学生' : '教师';
};

const fetchPendingUsers = async () => {
  try {
    if (userStore.userInfo?.role !== 'admin') {
      ElMessage.warning('无管理员权限');
      return;
    }

    // 修复：后端返回的res.data直接包含{code, data, message}，用户列表在res.data.data中
    const res = await getPendingUsers();
    pendingUsers.value = res.data; // 核心修复：正确获取后端返回的用户数组

    if (pendingUsers.value.length === 0) {
      ElMessage.info('当前暂无待审核的注册申请');
    }
  } catch (err) {
    const errMsg = err.response?.data?.message || '获取待审核用户失败，请稍后重试';
    ElMessage.error(errMsg);
  }
};

const handleApprove = async (userId) => {
  try {
    await approveUser(userId);
    ElMessage.success('审核通过成功');
    fetchPendingUsers();
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '审核通过失败');
  }
};

const handleReject = async (userId) => {
  try {
    await rejectUser(userId);
    ElMessage.success('审核驳回成功');
    fetchPendingUsers();
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '审核驳回失败');
  }
};

onMounted(() => {
  fetchPendingUsers();
});
</script>

<style scoped>
.audit-container {
  padding: 20px;
  min-height: calc(100vh - 120px);
}
</style>