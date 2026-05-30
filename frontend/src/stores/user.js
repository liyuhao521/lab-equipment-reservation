import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
  state: () => ({
    userInfo: JSON.parse(localStorage.getItem('userInfo')) || null,
    isLogin: !!localStorage.getItem('userInfo')
  }),
  actions: {
    // 登录
    login(userInfo) {
      this.userInfo = userInfo;
      this.isLogin = true;
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
    },
    // 退出登录
    logout() {
      this.userInfo = null;
      this.isLogin = false;
      localStorage.removeItem('userInfo');
    }
  }
});