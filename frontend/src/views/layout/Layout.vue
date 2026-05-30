<template>
  <el-container>
    <!-- 左侧菜单 -->
    <el-aside width="200px">
      <el-menu
        :default-active="$route.path"
        class="admin-menu"
        router
      >
        <el-menu-item index="/admin/equipment-manage">设备管理</el-menu-item>
        <el-menu-item index="/admin/equipment-overview">设备概览</el-menu-item>
        <el-menu-item index="/admin/reservation-review">预约审核</el-menu-item>
        <el-menu-item index="/admin/reservation-trend">预约趋势</el-menu-item>
        <!-- 新增：数据可视化入口 -->
        <el-menu-item index="/admin/visualization">数据可视化</el-menu-item>
      </el-menu>
    </el-aside>
    <!-- 主内容区 -->
    <el-container>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-menu { border-right: none; }
</style>