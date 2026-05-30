import { createRouter, createWebHistory } from 'vue-router';
// 全局布局
import Layout from '@/views/Layout.vue';
// 公共页面
import Home from '@/views/Home.vue';
import EquipmentList from '@/views/EquipmentList.vue';
import ReservationApply from '@/views/ReservationApply.vue';
import MyReservation from '@/views/MyReservation.vue';
import Login from '@/views/Login.vue';
import Register from '@/views/Register.vue';
import EquipmentMap from '@/views/layout/EquipmentMap.vue';
// 管理员页面（逐行校验组件路径和文件名）
import EquipmentManage from '@/views/admin/EquipmentManage.vue';
import EquipmentOverview from '@/views/admin/EquipmentOverview.vue';
import ReservationReview from '@/views/admin/ReservationReview.vue';
import ReservationTrend from '@/views/admin/ReservationTrend.vue';
import Visualization from '@/views/admin/Visualization.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/layout',
      component: Layout,
      children: [
        // 公共页面
        { path: 'home', component: Home },
        { path: 'equipment', component: EquipmentList },
        { path: 'reservation-apply', component: ReservationApply },
        { path: 'my-reservation', component: MyReservation },
        { path: 'equipment-map', component: EquipmentMap },
        
        // 管理员页面（路径与菜单index完全一致，无拼写错误）
        { path: 'admin-equipment', component: EquipmentManage },
        { path: 'admin-overview', component: EquipmentOverview },
        { path: 'admin-reservation', component: ReservationReview },
        { path: 'admin-trend', component: ReservationTrend },
        { path: 'admin-visualization', component: Visualization },
      ]
    },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    { path: '/', redirect: '/layout/home' }
  ]
});

// 路由守卫（权限控制）
router.beforeEach((to, from, next) => {
  const userStore = require('@/stores/user').useUserStore();
  const isAuthenticated = !!userStore.userInfo;
  const isAdmin = userStore.userInfo?.role === 'admin';
  const isAdminPage = to.path.includes('/layout/admin-');

  if (!isAuthenticated && to.path !== '/login' && to.path !== '/register') {
    next('/login');
    return;
  }

  if (!isAdmin && isAdminPage) {
    next('/layout/home');
    require('element-plus').ElMessage.warning('无管理员权限');
    return;
  }

  next();
});

export default router;