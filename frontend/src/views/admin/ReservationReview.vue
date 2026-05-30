<template>
  <div class="reservation-review">
    <el-page-header content="预约审核管理"></el-page-header>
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
        <el-table-column prop="real_name" label="申请人" width="100"></el-table-column>
        <el-table-column prop="eq_name" label="设备名称" width="150"></el-table-column>
        <el-table-column prop="model" label="设备型号" width="120"></el-table-column>
        <el-table-column prop="start_time" label="开始时间" width="180"></el-table-column>
        <el-table-column prop="end_time" label="结束时间" width="180"></el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag 
              v-if="row && row.status"
              :type="row.status === 'pending' ? 'warning' : 
                     row.status === 'approved' ? 'success' : 'danger'"
            >
              {{ 
                row.status === 'pending' ? '待审核' : 
                row.status === 'approved' ? '已通过' : '已驳回' 
              }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button 
              type="text" 
              @click="handleReview(row, 'approved')" 
              v-if="row && row.status === 'pending'"
            >
              通过
            </el-button>
            <el-button 
              type="text" 
              @click="handleReject(row)" 
              v-if="row && row.status === 'pending'"
            >
              驳回
            </el-button>
            <span v-else>
              <span v-if="row && row.reject_reason" class="reject-reason">
                驳回理由：{{ row.reject_reason }}
              </span>
              <span v-else>-</span>
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 驳回理由弹窗 -->
    <el-dialog 
      title="驳回预约" 
      v-model="rejectDialogVisible" 
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="rejectForm" 
        :rules="rejectRules" 
        ref="rejectFormRef" 
        label-width="80px"
      >
        <el-form-item label="驳回理由" prop="rejectReason">
          <el-input 
            v-model="rejectForm.rejectReason" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入驳回理由（如时间冲突、设备故障等）"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReject">确定驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { ElMessage, ElLoading } from 'element-plus';
import { getAllReservation, reviewReservation } from '@/api/reservation';
import { useUserStore } from '@/stores/user';
import { useRouter } from 'vue-router';

// 核心数据
const reservationList = ref([]);
const loading = ref(true);
const rejectDialogVisible = ref(false);
const rejectFormRef = ref(null);
const currentReserveId = ref('');
const rejectForm = ref({
  rejectReason: ''
});

// 路由和状态管理
const router = useRouter();
const userStore = useUserStore();

// 格式化数据，确保每个字段存在且有默认值
const formattedReservationList = computed(() => {
  return reservationList.value.map(item => ({
    reserve_id: item.reserve_id || '',
    real_name: item.real_name || '未知用户',
    eq_name: item.eq_name || '未知设备',
    model: item.model || '未知型号',
    start_time: item.start_time || '',
    end_time: item.end_time || '',
    status: item.status || 'pending',
    reject_reason: item.reject_reason || ''
  }));
});

// 表单验证规则
const rejectRules = ref({
  rejectReason: [
    { required: true, message: '请输入驳回理由', trigger: 'blur' },
    { min: 2, message: '理由至少2个字符', trigger: 'blur' }
  ]
});

// 获取所有预约记录（增强错误处理和权限检查）
const getReservations = async () => {
  // 权限检查：非管理员禁止访问
  if (userStore.userInfo?.role !== 'admin') {
    ElMessage.error('无权限访问，需管理员账号');
    router.push('/layout/home');
    return;
  }

  loading.value = true;
  try {
    const res = await getAllReservation();
    // 确保返回数据是数组
    reservationList.value = Array.isArray(res) ? res : [];
    if (reservationList.value.length === 0) {
      ElMessage.info('当前暂无预约记录');
    }
  } catch (err) {
    console.error('获取预约记录失败：', err);
    ElMessage.error('获取数据失败，请刷新页面重试');
    reservationList.value = [];
  } finally {
    loading.value = false; // 无论成功失败，关闭加载状态
  }
};

// 审核通过
const handleReview = async (row, status) => {
  try {
    // 显示加载中提示
    const loading = ElLoading.service({ text: '处理中...' });
    await reviewReservation(row.reserve_id, { status });
    ElMessage.success('审核通过成功');
    getReservations(); // 刷新列表
    loading.close();
  } catch (err) {
    console.error('审核失败：', err);
    ElMessage.error(err.response?.data?.message || '审核失败，请重试');
  }
};

// 打开驳回弹窗
const handleReject = (row) => {
  currentReserveId.value = row.reserve_id;
  rejectForm.value.rejectReason = ''; // 重置表单
  rejectDialogVisible.value = true; // 确保弹窗显示
};

// 提交驳回理由
const submitReject = async () => {
  // 表单验证
  await rejectFormRef.value.validate().catch(err => {
    console.error('表单验证失败：', err);
    return Promise.reject(err); // 阻止后续执行
  });

  try {
    const loading = ElLoading.service({ text: '处理中...' });
    await reviewReservation(currentReserveId.value, {
      status: 'rejected',
      reject_reason: rejectForm.value.rejectReason // 与后端字段保持一致
    });
    ElMessage.success('驳回成功');
    rejectDialogVisible.value = false;
    getReservations(); // 刷新列表
    loading.close();
  } catch (err) {
    console.error('驳回失败：', err);
    ElMessage.error(err.response?.data?.message || '驳回失败，请重试');
  }
};

// 页面挂载时加载数据
onMounted(() => {
  getReservations();
});
</script>

<style scoped>
.reservation-review {
  padding: 20px;
}
.reject-reason {
  color: #f56c6c; /* 红色显示驳回理由 */
  font-size: 12px;
}
</style>