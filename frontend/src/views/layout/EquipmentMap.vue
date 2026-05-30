<template>
  <div class="equipment-map">
    <el-card>
      <div slot="header">
        <h3>实验室设备分布</h3>
      </div>
      <div class="map-container">
        <!-- 用SVG绘制简易实验室布局 -->
        <svg width="800" height="600" viewBox="0 0 800 600">
          <rect x="100" y="100" width="200" height="200" fill="#f0f0f0" @click="showLab('物理实验室101')" />
          <text x="180" y="200" text-anchor="middle">物理实验室101</text>
          <rect x="400" y="100" width="200" height="200" fill="#f0f0f0" @click="showLab('电子实验室202')" />
          <text x="480" y="200" text-anchor="middle">电子实验室202</text>
          <rect x="100" y="400" width="200" height="200" fill="#f0f0f0" @click="showLab('生物实验室301')" />
          <text x="180" y="500" text-anchor="middle">生物实验室301</text>
        </svg>
      </div>
      <el-table v-if="labEquipment.length > 0" :data="labEquipment" border style="margin-top: 20px">
        <el-table-column prop="eq_name" label="设备名称" />
        <el-table-column prop="model" label="型号" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'available' ? 'success' : 'danger'">
              {{ row.status === 'available' ? '可用' : '不可用' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { getEquipmentByLab } from '@/api/equipment';

const labEquipment = ref([]);

const showLab = async (lab) => {
  const res = await getEquipmentByLab(lab);
  labEquipment.value = res;
};
</script>

<style scoped>
.map-container { margin: 20px 0; }
svg rect { cursor: pointer; stroke: #333; }
svg text { font-size: 14px; fill: #333; }
</style>