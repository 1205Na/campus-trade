/**
 * 校园二手交易平台 - 小程序入口
 * 功能：全局生命周期管理、用户登录状态维护
 */
const api = require('./utils/api');

App({
  /**
   * 小程序启动时
   */
  onLaunch() {
    console.log('🚀 校园二手交易平台启动');
    // 检查本地是否已有登录状态
    this.checkLoginStatus();
  },

  /**
   * 全局数据
   */
  globalData: {
    userInfo: null,      // 用户信息
    isLogin: false,      // 登录状态
    token: '',           // JWT Token
    baseUrl: 'http://localhost:3000',  // 后端API地址（开发环境）
  },

  /**
   * 检查本地登录状态
   */
  checkLoginStatus() {
    try {
      const token = wx.getStorageSync('token');
      const userInfo = wx.getStorageSync('userInfo');
      if (token && userInfo) {
        this.globalData.token = token;
        this.globalData.userInfo = userInfo;
        this.globalData.isLogin = true;
        console.log('✅ 已恢复登录状态:', userInfo.nickname);
      } else {
        console.log('👤 当前未登录');
      }
    } catch (err) {
      console.error('检查登录状态失败:', err);
    }
  },

  /**
   * 微信登录
   * 流程：wx.login获取code → 后端换取token → 存储本地
   */
  wxLogin(callback) {
    wx.login({
      success: (loginRes) => {
        if (!loginRes.code) {
          console.error('wx.login失败');
          wx.showToast({ title: '登录失败，请重试', icon: 'none' });
          return;
        }

        // 获取用户信息（新版微信需通过头像昵称填写组件）
        const userInfo = {
          nickname: '同学' + Math.random().toString(36).slice(2, 8),
          avatarUrl: ''
        };

        // 调用后端登录接口
        api.login(loginRes.code, userInfo.nickname, userInfo.avatarUrl)
          .then(res => {
            if (res.code === 200) {
              // 保存登录状态
              this.globalData.token = res.data.token;
              this.globalData.userInfo = res.data.user;
              this.globalData.isLogin = true;

              wx.setStorageSync('token', res.data.token);
              wx.setStorageSync('userInfo', res.data.user);

              console.log('✅ 登录成功:', res.data.user.nickname);

              if (callback) callback(true);
            } else {
              console.error('登录失败:', res.message);
              if (callback) callback(false);
            }
          })
          .catch(err => {
            console.error('登录请求异常:', err);
            if (callback) callback(false);
          });
      },
      fail: (err) => {
        console.error('wx.login调用失败:', err);
        if (callback) callback(false);
      }
    });
  },

  /**
   * 退出登录
   */
  logout() {
    this.globalData.token = '';
    this.globalData.userInfo = null;
    this.globalData.isLogin = false;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    console.log('👋 已退出登录');
  },

  /**
   * 检查登录状态，未登录则跳转登录页
   * @returns {boolean} 是否已登录
   */
  requireLogin() {
    if (!this.globalData.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' });
      return false;
    }
    return true;
  }
});
