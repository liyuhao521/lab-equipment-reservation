<template>
  <el-container style="min-height: 100vh">
    <el-aside width="200px" style="background-color: #f5f5f5">
      <el-menu 
        :default-active="activeMenu" 
        class="el-menu-vertical-demo" 
        @select="handleMenuSelect"
        router
      >
        <!-- 首页 -->
        <el-menu-item index="/layout/home">
          <el-icon><House /></el-icon>
          <span>首页</span>
        </el-menu-item>

        <!-- 设备列表（学生/教师可见） -->
        <el-menu-item index="/layout/equipment" v-if="!isAdmin">
          <el-icon><Box /></el-icon>
          <span>设备列表</span>
        </el-menu-item>

        <!-- 设备3D模型（学生/教师可见） -->
        <el-menu-item index="/layout/equipment-3d" v-if="!isAdmin">
          <el-icon><Camera /></el-icon>
          <span>设备3D模型</span>
        </el-menu-item>

        <!-- 预约申请（学生/教师可见） -->
        <el-menu-item index="/layout/reservation-apply" v-if="!isAdmin">
          <el-icon><Calendar /></el-icon>
          <span>预约申请</span>
        </el-menu-item>

        <!-- 我的预约（学生/教师可见） -->
        <el-menu-item index="/layout/my-reservation" v-if="!isAdmin">
          <el-icon><Document /></el-icon>
          <span>我的预约</span>
        </el-menu-item>
        
        <!-- 管理员中心 -->
        <el-sub-menu index="admin" v-if="isAdmin">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>管理员中心</span>
          </template>
          <el-menu-item index="/layout/admin-equipment">设备管理</el-menu-item>
          <el-menu-item index="/layout/admin-overview">设备概览</el-menu-item>
          <el-menu-item index="/layout/admin-reservation">预约审核</el-menu-item>
          <el-menu-item index="/layout/admin-trend">预约趋势</el-menu-item>
          <el-menu-item index="/layout/admin-visualization">数据可视化</el-menu-item>
          <!-- 新增：用户审核菜单 -->
          <el-menu-item index="/layout/admin-user-audit">用户审核</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee">
        <div>高校实验室设备预约管理系统</div>
        <div class="header-actions">
          <span class="user-info" v-if="userStore.userInfo">
            {{ userStore.userInfo.realName }}（{{ userRoleText }}）
          </span>
          <el-button type="text" @click="handleLogout" style="margin-left: 10px">退出登录</el-button>
        </div>
      </el-header>
      
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { ElMessage } from 'element-plus';
import { House, Box, Calendar, Document, Setting, Camera } from '@element-plus/icons-vue';

const router = useRouter();
const userStore = useUserStore();

// 权限判断：是否为管理员
const isAdmin = computed(() => userStore.userInfo?.role === 'admin');
// 当前激活的菜单（匹配路由路径）
const activeMenu = computed(() => router.currentRoute.value.path);
// 用户角色的中文文本
const userRoleText = computed(() => {
  const roleMap = { student: '学生', teacher: '教师', admin: '管理员' };
  return roleMap[userStore.userInfo?.role] || '';
});

// 菜单点击跳转（避免重复跳转）
const handleMenuSelect = (index) => {
  if (index !== activeMenu.value) {
    router.push(index).catch(err => console.error('路由跳转失败：', err));
  }
};

// 退出登录逻辑
const handleLogout = () => {
  userStore.logout();
  ElMessage.success('已退出登录');
  router.replace('/login');
};

// 初始化校验：未登录时强制跳转到登录页
onMounted(() => {
  if (!userStore.userInfo) {
    router.replace('/login');
    ElMessage.warning('请先登录');
  }
});
</script>

<style scoped>
.el-header {
  background-color: #fff;
  padding: 0 20px;
  height: 60px;
}
.el-aside {
  padding-top: 20px;
  height: 100vh;
  overflow-y: auto;
}
.header-actions {
  display: flex;
  align-items: center;
}
.user-info {
  color: #666;
  max-width: 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>