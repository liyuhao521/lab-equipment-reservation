<template>
  <div class="equipment-overview">
    <el-card>
      <div slot="header">
        <h3>设备状态概览</h3>
      </div>
      <div class="chart-container">
        <div id="status-pie" class="chart-item"></div>
        <div id="lab-bar" class="chart-item"></div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import * as echarts from 'echarts';
// 修复：导入名和api/equipment.js的导出名保持一致
import { getEquipmentStatusStats, getEquipmentByLab } from '@/api/equipment';

const initCharts = async () => {
  // 获取设备状态数据（修复：调用正确的函数名）
  const statusRes = await getEquipmentStatusStats();
  const labRes = await getEquipmentByLab();

  // 渲染饼图（设备状态分布）
  const pieChart = echarts.init(document.getElementById('status-pie'));
  pieChart.setOption({
    title: { text: '设备状态分布' },
    series: [{
      type: 'pie',
      data: statusRes.map(item => ({
        name: item.status === 'available' ? '可用' : item.status === 'unavailable' ? '不可用' : '维修中',
        value: item.count
      }))
    }]
  });

  // 渲染柱状图（实验室设备分布）
  const barChart = echarts.init(document.getElementById('lab-bar'));
  barChart.setOption({
    title: { text: '实验室设备分布' },
    xAxis: { data: labRes.map(item => item.lab_location) },
    yAxis: { type: 'value' },
    series: [{
      type: 'bar',
      data: labRes.map(item => item.count)
    }]
  });
};

onMounted(() => {
  initCharts();
});
</script>

<style scoped>
.chart-container {
  display: flex;
  gap: 20px;
}
.chart-item {
  width: 50%;
  height: 400px;
}
</style>