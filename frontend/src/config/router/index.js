import { createRouter, createWebHistory } from 'vue-router';
import Layout from '@/views/Layout.vue';
import Home from '@/views/Home.vue';
import EquipmentList from '@/views/EquipmentList.vue';
import ReservationApply from '@/views/ReservationApply.vue';
import MyReservation from '@/views/MyReservation.vue';
import Login from '@/views/Login.vue';
import Register from '@/views/Register.vue';
import EquipmentMap from '@/views/layout/EquipmentMap.vue';
import Equipment3DView from '@/views/Equipment3DView.vue';
// 管理员页面
import EquipmentManage from '@/views/admin/EquipmentManage.vue';
import EquipmentOverview from '@/views/admin/EquipmentOverview.vue';
import ReservationReview from '@/views/admin/ReservationReview.vue';
import ReservationTrend from '@/views/admin/ReservationTrend.vue';
import Visualization from '@/views/admin/Visualization.vue';
// 新增：导入用户审核页面
import AdminUserAudit from '@/views/AdminUserAudit.vue'; 

import { useUserStore } from '@/stores/user';
import { ElMessage } from 'element-plus';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/layout',
      component: Layout,
      children: [
        { path: 'home', component: Home },
        { path: 'equipment', component: EquipmentList },
        { path: 'equipment-3d', component: Equipment3DView },
        { path: 'reservation-apply', component: ReservationApply },
        { path: 'my-reservation', component: MyReservation },
        { path: 'equipment-map', component: EquipmentMap },
        // 管理员页面
        { path: 'admin-equipment', component: EquipmentManage },
        { path: 'admin-overview', component: EquipmentOverview },
        { path: 'admin-reservation', component: ReservationReview },
        { path: 'admin-trend', component: ReservationTrend },
        { path: 'admin-visualization', component: Visualization },
        // 新增：用户审核页面路由
        { path: 'admin-user-audit', component: AdminUserAudit } 
      ]
    },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    { path: '/', redirect: '/layout/home' }
  ]
});

// 路由守卫（原有逻辑不变）
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const isAuthenticated = !!userStore.userInfo;
  const isAdmin = userStore.userInfo?.role === 'admin';
  const isAdminPage = to.path.includes('/layout/admin-');

  if (!isAuthenticated && to.path !== '/login' && to.path !== '/register') {
    next('/login');
    return;
  }

  if (!isAdmin && isAdminPage) {
    next('/layout/home');
    ElMessage.warning('无管理员权限');
    return;
  }

  next();
});

export default router;