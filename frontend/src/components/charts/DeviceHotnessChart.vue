<template>
  <div class="chart-container">
    <el-card>
      <h3>设备预约热度排行（前10）</h3>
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
    // 修正：去掉重复的/api前缀
    const data = await request.get('/reservation/device-hotness');
    
    // 数据校验
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('暂无设备预约数据');
    }

    const chart = echarts.init(chartRef.value);
    chart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: {
        type: 'category',
        data: data.map(item => item.eq_name || '未知设备'),
        axisLabel: { 
          rotate: 45, // 设备名称旋转防重叠
          interval: 0 // 强制显示所有标签
        }
      },
      yAxis: { 
        type: 'value',
        name: '预约次数' 
      },
      series: [{
        type: 'bar',
        data: data.map(item => item.count || 0),
        color: '#2f5496',
        label: { // 显示数值
          show: true,
          position: 'top'
        }
      }]
    });

    window.addEventListener('resize', () => chart.resize());

  } catch (err) {
    console.error('设备热度图表加载失败：', err);
    ElMessage.error('设备热度数据加载失败，请刷新页面重试');
  }
});
</script>

<style scoped>
.chart-container { margin-bottom: 20px; }
.chart { width: 100%; height: 400px; }
</style>