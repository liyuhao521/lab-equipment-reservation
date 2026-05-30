<template>
  <div class="chart-container">
    <el-card>
      <h3>设备状态分布</h3>
      <div ref="chartRef" class="chart"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as echarts from 'echarts';
import request from '@/utils/request';
import { ElMessage } from 'element-plus';

const chartRef = ref(null);

onMounted(async () => {
  try {
    // 修正：匹配后端设备状态接口路径（/equipment/status）
    const data = await request.get('/equipment/status');
    
    // 数据校验
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('暂无设备状态数据');
    }

    const chart = echarts.init(chartRef.value);
    chart.setOption({
      title: { text: '设备状态占比' },
      tooltip: { trigger: 'item' }, // 显示占比详情
      legend: { 
        orient: 'vertical',
        left: 10, // 图例居左
        data: data.map(item => 
          item.status === '可用' ? '可用设备' : 
          item.status === '维修中' ? '维修中设备' : '不可用设备'
        )
      },
      series: [{
        type: 'pie',
        data: data.map(item => ({
          name: item.status === '可用' ? '可用设备' : 
                item.status === '维修中' ? '维修中设备' : '不可用设备',
          value: item.count || 0
        })),
        radius: '60%',
        label: { // 显示数值和占比
          formatter: '{b}: {c} ({d}%)'
        }
      }]
    });

    window.addEventListener('resize', () => chart.resize());

  } catch (err) {
    console.error('设备状态图表加载失败：', err);
    ElMessage.error('设备状态数据加载失败，请刷新页面重试');
  }
});
</script>

<style scoped>
.chart-container { margin-bottom: 20px; }
.chart { width: 100%; height: 400px; }
</style>