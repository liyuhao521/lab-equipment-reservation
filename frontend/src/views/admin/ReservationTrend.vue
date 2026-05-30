<template>
  <div class="reservation-trend">
    <el-card>
      <div slot="header">
        <h3>预约趋势分析</h3>
      </div>
      <div class="chart-container">
        <div id="trend-line" class="chart-item"></div>
        <div id="status-stack" class="chart-item"></div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import * as echarts from 'echarts';
import { getReservationTrend, getReservationStatusTrend } from '@/api/reservation';

const initCharts = async () => {
  const trendRes = await getReservationTrend();
  const statusRes = await getReservationStatusTrend();

  // 折线图（预约量趋势）
  const lineChart = echarts.init(document.getElementById('trend-line'));
  lineChart.setOption({
    title: { text: '近30天预约量趋势' },
    xAxis: { data: trendRes.map(item => item.date) },
    yAxis: { type: 'value' },
    series: [{
      type: 'line',
      data: trendRes.map(item => item.count)
    }]
  });

  // 堆叠柱状图（预约状态分布）
  const stackChart = echarts.init(document.getElementById('status-stack'));
  stackChart.setOption({
    title: { text: '预约状态分布' },
    xAxis: { data: statusRes.map(item => item.date) },
    yAxis: { type: 'value' },
    series: [
      { type: 'bar', name: '待审核', data: statusRes.map(item => item.pending) },
      { type: 'bar', name: '已通过', data: statusRes.map(item => item.approved) },
      { type: 'bar', name: '已驳回', data: statusRes.map(item => item.rejected) }
    ],
    legend: { data: ['待审核', '已通过', '已驳回'] }
  });
};

onMounted(() => {
  initCharts();
});
</script>

<style scoped>
/* 样式同设备状态看板 */
.chart-container { display: flex; gap: 20px; }
.chart-item { width: 50%; height: 400px; }
</style>