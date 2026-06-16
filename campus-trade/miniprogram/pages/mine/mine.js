/**
 * 我的页面
 * 功能：查看/编辑个人信息、我的发布、我的收藏、退出登录
 */
const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    isLogin: false,
    userInfo: null,
    myItems: [],
    statusMap: { 1: '在售', 2: '已售', 3: '已下架' }
  },

  onShow() {
    this.checkLoginAndLoad();
  },

  /**
   * 检查登录状态并加载数据
   */
  checkLoginAndLoad() {
    const app = getApp();
    if (app.globalData.isLogin) {
      this.setData({ isLogin: true, userInfo: app.globalData.userInfo });
      this.loadProfile();
      this.loadMyItems();
    } else {
      this.setData({ isLogin: false, userInfo: null, myItems: [] });
    }
  },

  /**
   * 加载用户详细信息
   */
  async loadProfile() {
    try {
      const res = await api.getUserProfile();
      if (res.code === 200) {
        this.setData({ userInfo: res.data });
        // 同步更新全局数据
        const app = getApp();
        app.globalData.userInfo = res.data;
        wx.setStorageSync('userInfo', res.data);
      }
    } catch (err) {
      console.error('加载用户信息失败:', err);
    }
  },

  /**
   * 加载我的发布（前5条预览）
   */
  async loadMyItems() {
    try {
      const res = await api.getMyItems({ page: 1, pageSize: 5 });
      if (res.code === 200) {
        const items = res.data.list.map(item => ({
          ...item,
          price: util.formatPrice(item.price),
          createdAt: util.timeAgo(item.createdAt)
        }));
        this.setData({ myItems: items });
      }
    } catch (err) {
      console.error('加载我的发布失败:', err);
    }
  },

  /**
   * 跳转登录
   */
  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  /**
   * 跳转我的发布列表
   */
  goMyItems(e) {
    const status = e.currentTarget.dataset.status || '';
    wx.navigateTo({ url: `/pages/mine/mine?tab=items&status=${status}` });
  },

  /**
   * 跳转收藏列表
   */
  goMyFavorites() {
    // 跳转首页并筛选收藏（简化处理，使用本地存储）
    wx.showToast({ title: '可在首页查看收藏商品', icon: 'none' });
  },

  /**
   * 跳转商品详情
   */
  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  /**
   * 编辑商品
   */
  editItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/publish/publish?id=${id}` });
  },

  /**
   * 删除商品（下架）
   */
  async deleteItem(e) {
    const id = e.currentTarget.dataset.id;

    wx.showModal({
      title: '确认下架',
      content: '下架后商品将不再对外展示，确定要下架吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await api.deleteItem(id);
            wx.showToast({ title: '已下架', icon: 'success' });
            this.loadMyItems();
          } catch (err) {
            console.error('下架失败:', err);
          }
        }
      }
    });
  },

  /**
   * 退出登录
   */
  handleLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          getApp().logout();
          this.setData({
            isLogin: false,
            userInfo: null,
            myItems: []
          });
          wx.showToast({ title: '已退出', icon: 'success' });
        }
      }
    });
  }
});
