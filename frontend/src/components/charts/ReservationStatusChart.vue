<template>
  <div class="chart-container">
    <el-card>
      <h3>预约状态统计</h3>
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
    const data = await request.get('/reservation/status-distribution');
    
    // 数据校验
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('暂无预约状态数据');
    }

    const chart = echarts.init(chartRef.value);
    chart.setOption({
      tooltip: { trigger: 'item' }, // 点击提示详情
      xAxis: { 
        type: 'category', 
        data: data.map(item => item.status || '未知状态')
      },
      yAxis: { 
        type: 'value',
        name: '数量' 
      },
      series: [{
        type: 'bar',
        data: data.map(item => item.count || 0),
        color: ['#ffb042', '#67c23a', '#f56c6c'], // 待审核、已通过、已驳回
        label: { // 显示数值
          show: true,
          position: 'top'
        }
      }]
    });

    window.addEventListener('resize', () => chart.resize());

  } catch (err) {
    console.error('预约状态图表加载失败：', err);
    ElMessage.error('预约状态数据加载失败，请刷新页面重试');
  }
});
</script>

<style scoped>
.chart-container { margin-bottom: 20px; }
.chart { width: 100%; height: 400px; }
</style>