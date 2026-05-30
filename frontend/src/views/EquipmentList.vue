<template>
  <div class="equipment-list">
    <el-page-header content="设备列表"></el-page-header>
    <el-card>
      <!-- 新增：筛选表单 -->
      <el-form :model="searchForm" inline class="search-form" @submit.prevent>
        <el-form-item label="设备名称">
          <el-input 
            v-model="searchForm.eq_name" 
            placeholder="请输入设备名称" 
            clearable 
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="型号">
          <el-input 
            v-model="searchForm.model" 
            placeholder="请输入型号" 
            clearable 
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="所在实验室">
          <el-input 
            v-model="searchForm.lab_location" 
            placeholder="请输入实验室" 
            clearable 
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchEquipments">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 原有表格（未修改） -->
      <el-table :data="equipmentList" border style="width: 100%">
        <el-table-column prop="eq_id" label="设备ID" width="80"></el-table-column>
        <el-table-column prop="eq_name" label="设备名称" width="150"></el-table-column>
        <el-table-column prop="model" label="型号" width="120"></el-table-column>
        <el-table-column prop="lab_location" label="所在实验室" width="150"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'available' ? 'success' : 'danger'">
              {{ scope.row.status === 'available' ? '可用' : '不可用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fault_remark" label="故障备注" width="200"></el-table-column>
        <el-table-column label="操作" width="120" v-if="equipmentList.length > 0">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleReserve(scope.row)"
              :disabled="scope.row.status !== 'available'"
            >
              预约
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 新增：分页组件 -->
      <el-pagination
        v-if="total > 0"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[5, 10, 20]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        style="margin-top: 15px; text-align: right"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getEquipmentList } from '@/api/equipment'; // 保留原有接口

const router = useRouter();
const equipmentList = ref([]);

// 新增：筛选和分页相关变量
const searchForm = ref({
  eq_name: '',
  model: '',
  lab_location: ''
});
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 新增：带筛选和分页的查询函数
const fetchEquipments = async () => {
  try {
    // 保留原有接口调用，新增参数传递
    const res = await getEquipmentList({
      ...searchForm.value,
      page: currentPage.value,
      pageSize: pageSize.value
    });
    // 兼容后端返回格式（未传分页参数时返回数组，传参数时返回分页对象）
    if (res.list) {
      equipmentList.value = res.list;
      total.value = res.total;
    } else {
      equipmentList.value = res;
      total.value = res.length;
    }
  } catch (err) {
    console.error('获取设备列表失败：', err);
    ElMessage.error('获取设备列表失败');
  }
};

// 新增：重置筛选条件
const resetSearch = () => {
  searchForm.value = { eq_name: '', model: '', lab_location: '' };
  currentPage.value = 1;
  fetchEquipments();
};

// 新增：分页事件处理
const handleSizeChange = (val) => {
  pageSize.value = val;
  currentPage.value = 1;
  fetchEquipments();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  fetchEquipments();
};

// 原有：预约功能（未修改）
const handleReserve = (row) => {
  router.push({
    path: '/layout/reservation-apply',
    query: { eqId: row.eq_id }
  });
};

// 页面加载时初始化（改用新的查询函数）
onMounted(() => {
  fetchEquipments();
});
</script>

<style scoped>
.equipment-list {
  padding: 20px;
}
/* 新增：筛选表单样式 */
.search-form {
  margin-bottom: 15px;
  padding: 10px 0;
}
</style>