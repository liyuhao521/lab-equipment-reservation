<template>
  <div class="reservation-apply">
    <el-page-header content="设备预约申请"></el-page-header>
    <el-card>
      <el-form 
        :model="applyForm" 
        :rules="applyRules" 
        ref="applyFormRef" 
        label-width="100px"
      >
        <el-form-item label="设备" prop="eqId">
          <el-select v-model="applyForm.eqId" placeholder="请选择设备" @change="fetchReservedTimes">
            <el-option 
              v-for="item in equipmentList" 
              :key="item.eq_id" 
              :label="item.eq_name" 
              :value="item.eq_id"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="设备占用状态">
          <FullCalendar
            :options="calendarOptions"
            class="calendar-container"
          ></FullCalendar>
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="applyForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            :disabled-date="disabledPastDate"
            value-format="YYYY-MM-DD HH:mm:ss"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="applyForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
            :disabled-date="(time) => disabledPastDate(time) || new Date(time) <= new Date(applyForm.startTime)"
            value-format="YYYY-MM-DD HH:mm:ss"
          ></el-date-picker>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitApply">提交预约申请</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import zhCnLocale from '@fullcalendar/core/locales/zh-cn';
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';
import { getEquipmentList } from '@/api/equipment'; 
import { submitReservation, getEquipmentReservedTimes } from '@/api/reservation';

const userStore = useUserStore();
const applyFormRef = ref(null);
const equipmentList = ref([]);
const applyForm = ref({ eqId: '', startTime: '', endTime: '' });
const reservedTimes = ref([]);

// 日历配置（动态更新事件）
const calendarOptions = ref({
  plugins: [dayGridPlugin, timeGridPlugin],
  initialView: 'timeGridWeek',
  selectable: false,
  editable: false,
  events: [], // 初始为空，后续动态赋值
  locale: zhCnLocale,
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay'
  },
  slotDuration: '00:30:00',
});

// 禁止选择过去的时间
const disabledPastDate = (time) => {
  return new Date(time).getTime() < new Date().getTime();
};

// 获取可用设备列表
const getEquipments = async () => {
  try {
    const res = await getEquipmentList();
    equipmentList.value = res.filter(item => item.status === 'available');
  } catch (err) {
    ElMessage.error('获取设备列表失败');
  }
};

// 获取设备已占用时段（并打印调试日志）
const fetchReservedTimes = async (eqId) => {
  if (!eqId) {
    reservedTimes.value = [];
    calendarOptions.value.events = [];
    return;
  }
  try {
    const res = await getEquipmentReservedTimes(eqId);
    console.log('后端返回的设备占用数据:', res); // 调试日志
    reservedTimes.value = res || [];
    // 转换为FullCalendar可识别的事件格式
    calendarOptions.value.events = reservedTimes.value.map(item => ({
      title: item.status_text || '已占用',
      start: item.start_time,
      end: item.end_time,
      color: '#ff4d4f',
      allDay: false
    }));
  } catch (err) {
    ElMessage.error('获取设备占用状态失败');
  }
};

// 提交预约申请
const submitApply = async () => {
  if (!applyFormRef.value) return;
  try {
    await applyFormRef.value.validate();
    await submitReservation({
      eq_id: applyForm.value.eqId,
      start_time: applyForm.value.startTime,
      end_time: applyForm.value.endTime,
      user_id: userStore.userInfo?.userId
    });
    ElMessage.success('预约申请提交成功，等待审核');
    applyForm.value = { eqId: '', startTime: '', endTime: '' };
    fetchReservedTimes(applyForm.value.eqId); // 提交后刷新占用状态
  } catch (err) {
    ElMessage.error(err.message || '提交预约失败，请重试');
  }
};

// 表单验证规则
const applyRules = ref({
  eqId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
});

onMounted(() => {
  getEquipments();
});
</script>

<style scoped>
.reservation-apply { padding: 20px; }
.calendar-container {
  width: 100%;
  height: 400px;
  margin: 20px 0;
  border: 1px solid #eee;
}
:deep(.fc-event-title) { color: #fff !important; }
</style>