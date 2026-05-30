<template>
  <div class="register-container">
    <el-card class="register-card">
      <h2 class="register-title">用户注册</h2>
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" label-width="80px">
        <el-form-item label="账号" prop="username">
          <el-input v-model="registerForm.username" placeholder="学生请输入学号，教师请输入工号"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="registerForm.password" type="password" placeholder="请输入密码（至少6位）"></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码"></el-input>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="registerForm.role" placeholder="请选择角色">
            <el-option label="学生" value="student"></el-option>
            <el-option label="教师" value="teacher"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="真实姓名" prop="real_name">
          <el-input v-model="registerForm.real_name" placeholder="请输入真实姓名"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleRegister" class="register-btn">注册</el-button>
          <el-button type="text" @click="goToLogin">已有账号？登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { userRegister } from '@/api/user';

const router = useRouter();
const registerFormRef = ref(null);

// 表单数据（直接引用此对象，避免通过表单ref获取）
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  role: '',
  real_name: ''
});

// 修复：直接使用registerForm对象比对密码
const checkPassword = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次密码输入不一致'));
  } else {
    callback();
  }
};

// 表单规则
const registerRules = reactive({
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: checkPassword, trigger: 'blur' }
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  real_name: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }]
});

// 提交注册
const handleRegister = async () => {
  try {
    await registerFormRef.value.validate();
    await userRegister(registerForm);
    ElMessage.success('注册成功，请等待管理员审核！');
    router.push('/login');
  } catch (err) {
    console.error('注册失败：', err);
    ElMessage.error(err.message || '注册失败，请重试');
  }
};

// 跳转到登录页
const goToLogin = () => {
  router.push('/login');
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f5f5;
}
.register-card {
  width: 400px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}
.register-title {
  text-align: center;
  margin-bottom: 20px;
  color: #1989fa;
}
.register-btn {
  width: 100%;
}
</style>