<template>
  <div class="admin-visualization">
    <el-page-header content="数据可视化"></el-page-header>
    <el-row :gutter="20">
      <el-col :span="12">
        <DeviceStatusChart />
      </el-col>
      <el-col :span="12">
        <ReservationStatusChart />
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <ReservationTrendChart />
      </el-col>
      <el-col :span="12">
        <DeviceHotnessChart />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
// 确保图表组件路径正确（根据实际存放位置调整）
import DeviceStatusChart from '@/components/charts/DeviceStatusChart.vue';
import ReservationStatusChart from '@/components/charts/ReservationStatusChart.vue';
import ReservationTrendChart from '@/components/charts/ReservationTrendChart.vue';
import DeviceHotnessChart from '@/components/charts/DeviceHotnessChart.vue';
</script>

<style scoped>
.admin-visualization { padding: 20px; }
</style>