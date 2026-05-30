import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
// 修正：路由文件实际路径是 src/config/router/index.js，需对应调整导入路径
import router from './config/router'; 
import App from './App.vue';

// 导入 FullCalendar 组件
import FullCalendar from '@fullcalendar/vue3';

const app = createApp(App);

// 注册所有Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 全局注册 FullCalendar
app.component('FullCalendar', FullCalendar);

// 核心配置：确保Pinia、ElementPlus、Router正确注册
app.use(createPinia());
app.use(ElementPlus);
app.use(router); // 路由必须正确导入才能生效
app.mount('#app');