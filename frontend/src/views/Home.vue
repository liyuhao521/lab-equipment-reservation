<template>
  <div class="home-container">
    <el-card>
      <div slot="header">
        <h2>欢迎使用实验室设备预约系统</h2>
      </div>
      <!-- 修复：添加用户信息存在性判断，避免空值报错 -->
      <div class="user-info" v-if="userStore.userInfo">
        <p>当前登录用户：{{ userStore.userInfo.real_name }}（{{ userRoleText }}）</p>
        <p>账号：{{ userStore.userInfo.username }}</p>
      </div>
      <div class="user-info" v-else>
        <p>请登录后查看用户信息</p>
      </div>
      <el-divider></el-divider>
      <div class="function-guide">
        <h3>功能指引</h3>
        <el-card class="guide-item" v-for="(item, index) in guideItems" :key="index">
          {{ index + 1 }}. {{ item }}
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user';
import { computed } from 'vue';

const userStore = useUserStore();

// 修复：处理用户未登录时的角色显示
const userRoleText = computed(() => {
  if (!userStore.userInfo) return '';
  const roleMap = { student: '学生', teacher: '教师', admin: '管理员' };
  return roleMap[userStore.userInfo.role] || '';
});

// 功能指引（管理员新增用户审核指引）
const guideItems = computed(() => {
  const baseItems = [
    '点击左侧菜单「设备列表」查看可预约设备',
    '点击「预约申请」提交设备使用申请',
    '点击「我的预约」查看个人预约记录'
  ];
  // 管理员专属指引
  if (userStore.userInfo?.role === 'admin') {
    return [...baseItems, 
      '点击「用户审核」处理待审核的注册申请',
      '点击「管理员中心」管理设备和审核预约'
    ];
  }
  return baseItems;
});
</script>

<style scoped>
.home-container {
  padding: 20px;
}
.user-info {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}
.function-guide {
  margin-top: 20px;
}
.guide-item {
  margin-bottom: 10px;
}
</style>