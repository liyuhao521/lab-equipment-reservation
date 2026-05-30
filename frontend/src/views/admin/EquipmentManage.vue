<template>
  <div class="equipment-manage">
    <el-card>
      <div slot="header">
        <h3>设备管理</h3>
        <!-- 新增设备按钮（原有按钮保留） -->
        <el-button type="primary" @click="handleAdd">新增设备</el-button>
      </div>

      <!-- 设备表格（原有内容不变） -->
      <el-table :data="equipmentList" border style="width: 100%">
        <el-table-column prop="eq_id" label="设备ID" width="80" />
        <el-table-column prop="eq_name" label="设备名称" width="150" />
        <el-table-column prop="model" label="型号" width="120" />
        <el-table-column prop="lab_location" label="所在实验室" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'available' ? 'success' : 'danger'">
              {{ scope.row.status === 'available' ? '可用' : '不可用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fault_remark" label="故障备注" width="200" />
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleStatusChange(scope.row)"
            >
              {{ scope.row.status === 'available' ? '标记为不可用' : '标记为可用' }}
            </el-button>
            
            <el-button 
              type="warning" 
              size="small" 
              @click="handleEdit(scope.row)"
              style="margin-left: 5px"
            >
              编辑
            </el-button>
            
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              style="margin-left: 5px"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 新增：新增设备弹窗 -->
      <el-dialog v-model="addDialogVisible" title="新增设备" width="500px">
        <el-form :model="addForm" label-width="80px">
          <el-form-item label="设备名称" required>
            <el-input v-model="addForm.eq_name" placeholder="请输入设备名称" />
          </el-form-item>
          <el-form-item label="型号" required>
            <el-input v-model="addForm.model" placeholder="请输入设备型号" />
          </el-form-item>
          <el-form-item label="所在实验室" required>
            <el-input v-model="addForm.lab_location" placeholder="请输入所在实验室" />
          </el-form-item>
          <el-form-item label="故障备注">
            <el-input v-model="addForm.fault_remark" type="textarea" placeholder="选填：设备故障说明" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAdd">确认新增</el-button>
        </template>
      </el-dialog>

      <!-- 原有：编辑设备弹窗（保持不变） -->
      <el-dialog v-model="editDialogVisible" title="编辑设备" width="500px">
        <el-form :model="editForm" label-width="80px">
          <el-form-item label="设备名称">
            <el-input v-model="editForm.eq_name" />
          </el-form-item>
          <el-form-item label="型号">
            <el-input v-model="editForm.model" />
          </el-form-item>
          <el-form-item label="所在实验室">
            <el-input v-model="editForm.lab_location" />
          </el-form-item>
          <el-form-item label="故障备注">
            <el-input v-model="editForm.fault_remark" type="textarea" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitEdit">确认修改</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  getEquipmentList, 
  updateEquipmentStatus,
  updateEquipment,
  deleteEquipment,
  // 新增：引入新增设备接口
  addEquipment
} from '@/api/equipment';

const equipmentList = ref([]);
// 新增：新增设备弹窗相关变量
const addDialogVisible = ref(false);
const addForm = ref({
  eq_name: '',
  model: '',
  lab_location: '',
  fault_remark: ''
});
// 原有：编辑弹窗相关变量（保持不变）
const editDialogVisible = ref(false);
const editForm = ref({});

// 加载设备列表（原有逻辑不变）
const loadEquipment = async () => {
  const res = await getEquipmentList();
  equipmentList.value = res;
};

// 新增：打开新增设备弹窗
const handleAdd = () => {
  // 重置表单
  addForm.value = {
    eq_name: '',
    model: '',
    lab_location: '',
    fault_remark: ''
  };
  addDialogVisible.value = true;
};

// 新增：提交新增设备表单
const submitAdd = async () => {
  // 简单校验必填项
  if (!addForm.value.eq_name || !addForm.value.model || !addForm.value.lab_location) {
    ElMessage.warning('设备名称、型号、所在实验室为必填项');
    return;
  }
  try {
    await addEquipment(addForm.value);
    ElMessage.success('设备新增成功');
    addDialogVisible.value = false;
    loadEquipment(); // 刷新设备列表
  } catch (err) {
    ElMessage.error('新增设备失败，请重试');
  }
};

// 原有：状态切换（保持不变）
const handleStatusChange = async (row) => {
  const newStatus = row.status === 'available' ? 'unavailable' : 'available';
  await updateEquipmentStatus(row.eq_id, { status: newStatus });
  ElMessage.success('设备状态更新成功');
  loadEquipment();
};

// 原有：打开编辑弹窗（保持不变）
const handleEdit = (row) => {
  editForm.value = { ...row };
  editDialogVisible.value = true;
};

// 原有：提交编辑表单（保持不变）
const submitEdit = async () => {
  await updateEquipment(editForm.value.eq_id, editForm.value);
  ElMessage.success('设备信息修改成功');
  editDialogVisible.value = false;
  loadEquipment();
};

// 原有：删除设备（保持不变）
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('此操作将永久删除该设备，是否继续？', '提示', {
      type: 'warning'
    });
    await deleteEquipment(row.eq_id);
    ElMessage.success('设备删除成功');
    loadEquipment();
  } catch (err) {
    if (err !== 'cancel') ElMessage.error('删除失败，请重试');
  }
};

onMounted(() => {
  loadEquipment();
});
</script>

<style scoped>
.equipment-manage {
  padding: 20px;
}
</style>