<template>
  <div class="chart-container">
    <el-card>
      <h3>近30天预约量趋势</h3>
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
    // 修正：去掉重复的/api前缀（baseURL已包含）
    const data = await request.get('/reservation/trend');
    
    // 数据校验
    if (!Array.isArray(data)) {
      throw new Error('数据格式错误，预期为数组');
    }

    const chart = echarts.init(chartRef.value);
    chart.setOption({
      tooltip: { trigger: 'axis' }, // 鼠标悬停提示
      xAxis: { 
        type: 'category', 
        data: data.map(item => item.date || '未知日期'),
        axisLabel: { rotate: 30 } // 日期旋转防重叠
      },
      yAxis: { 
        type: 'value',
        name: '预约数量' 
      },
      series: [{
        type: 'line',
        data: data.map(item => item.count || 0),
        smooth: true,
        color: '#409EFF',
        markPoint: { // 标记最高点
          data: [{ type: 'max', name: '最大值' }]
        }
      }]
    });

    // 监听窗口 resize 自动调整图表大小
    window.addEventListener('resize', () => chart.resize());

  } catch (err) {
    console.error('预约趋势图表加载失败：', err);
    ElMessage.error('预约趋势数据加载失败，请刷新页面重试');
  }
});
</script>

<style scoped>
.chart-container { margin-bottom: 20px; }
.chart { width: 100%; height: 400px; }
</style>