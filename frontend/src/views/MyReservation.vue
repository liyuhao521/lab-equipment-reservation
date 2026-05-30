<template>
  <div class="my-reservation">
    <el-page-header content="我的预约"></el-page-header>
    <el-card>
      <!-- 加载状态 -->
      <el-skeleton :loading="loading" row-count="5" :columns="6"></el-skeleton>
      
      <el-table 
        v-if="!loading" 
        :data="formattedReservationList" 
        border 
        style="width: 100%"
        empty-text="暂无预约记录"
      >
        <el-table-column prop="reserve_id" label="预约ID" width="80"></el-table-column>
        <el-table-column prop="eq_name" label="设备名称" width="150"></el-table-column>
        <el-table-column prop="model" label="设备型号" width="120"></el-table-column>
        <el-table-column prop="start_time" label="开始时间" width="180"></el-table-column>
        <el-table-column prop="end_time" label="结束时间" width="180"></el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag 
              v-if="scope.row.status"
              :type="scope.row.status === 'pending' ? 'warning' : 
                     scope.row.status === 'approved' ? 'success' : 'danger'"
            >
              {{ 
                scope.row.status === 'pending' ? '待审核' : 
                scope.row.status === 'approved' ? '已通过' : '已驳回' 
              }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button 
              type="text" 
              @click="handleCancel(scope.row)" 
              v-if="scope.row.status === 'pending'"
            >
              取消预约
            </el-button>
            <span v-else>
              <span v-if="scope.row.reject_reason" class="reject-reason">
                驳回理由：{{ scope.row.reject_reason }}
              </span>
              <span v-else>-</span>
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';
import { getMyReservation, cancelReservation } from '@/api/reservation';

const userStore = useUserStore();
const loading = ref(true);
const reservationList = ref([]);

// 格式化数据，确保每个字段存在且有默认值
const formattedReservationList = computed(() => {
  return reservationList.value.map(item => ({
    reserve_id: item.reserve_id || '',
    eq_name: item.eq_name || '未知设备',
    model: item.model || '未知型号',
    start_time: item.start_time || '',
    end_time: item.end_time || '',
    status: item.status || 'pending',
    reject_reason: item.reject_reason || ''
  }));
});

// 获取我的预约记录
const getMyReservations = async () => {
  try {
    if (!userStore.userInfo?.userId) {
      ElMessage.warning('用户信息异常，请重新登录');
      return;
    }
    const res = await getMyReservation(userStore.userInfo.userId);
    reservationList.value = Array.isArray(res) ? res : [];
    if (reservationList.value.length === 0) {
      ElMessage.info('当前暂无预约记录');
    }
  } catch (err) {
    console.error('获取预约记录失败：', err);
    ElMessage.error('获取数据失败，请刷新页面重试');
    reservationList.value = [];
  } finally {
    loading.value = false;
  }
};

// 取消预约
const handleCancel = async (row) => {
  try {
    await cancelReservation(row.reserve_id);
    ElMessage.success('取消预约成功');
    getMyReservations(); // 刷新列表
  } catch (err) {
    console.error('取消预约失败：', err);
    ElMessage.error(err.response?.data?.message || '取消预约失败，请重试');
  }
};

onMounted(() => {
  if (!userStore.userInfo) {
    ElMessage.warning('请先登录');
    return;
  }
  getMyReservations();
});
</script>

<style scoped>
.my-reservation {
  padding: 20px;
}
.reject-reason {
  color: #f56c6c;
  font-size: 12px;
}
</style>