<template>
  <div class="my-reservation">
    <el-timeline v-if="formattedReservationList.length > 0">
      <el-timeline-item 
        v-for="item in formattedReservationList" 
        :key="item.reserve_id"
        :timestamp="formatTime(item.submit_time)"
        :type="item.status === 'pending' ? 'warning' : item.status === 'approved' ? 'success' : 'danger'"
      >
        <h4>设备：{{ item.eq_name }}（{{ item.model }}）</h4>
        <p>时间：{{ formatDateTime(item.start_time) }} 至 {{ formatDateTime(item.end_time) }}</p>
        <p>状态：{{ item.status === 'pending' ? '待审核' : item.status === 'approved' ? '已通过' : '已驳回' }}</p>
        <p v-if="item.reject_reason">驳回理由：{{ item.reject_reason }}</p>
      </el-timeline-item>
    </el-timeline>
    <div v-else>暂无预约记录</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getMyReservation } from '@/api/reservation';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();
const formattedReservationList = ref([]);

const formatTime = (time) => {
  return new Date(time).toLocaleString();
};

const formatDateTime = (time) => {
  return new Date(time).toLocaleString('zh-CN', { 
    year: 'numeric', month: '2-digit', day: '2-digit', 
    hour: '2-digit', minute: '2-digit', second: '2-digit' 
  });
};

const fetchMyReservation = async () => {
  const res = await getMyReservation(userStore.userInfo.userId);
  formattedReservationList.value = res;
};

onMounted(() => {
  fetchMyReservation();
});
</script>