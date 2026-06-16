/**
 * 商品详情页
 * 功能：查看商品详情、预览图片、收藏、联系卖家
 */
const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    item: null,
    loading: true,
    publishTime: '',
    conditionText: '',
    statusText: '',
    categoryName: ''
  },

  onLoad(options) {
    if (options.id) {
      this.loadDetail(options.id);
    } else {
      wx.showToast({ title: '商品不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  /**
   * 加载商品详情
   */
  async loadDetail(id) {
    this.setData({ loading: true });
    try {
      const res = await api.getItemDetail(id);
      if (res.code === 200) {
        const item = res.data;
        this.setData({
          item,
          loading: false,
          publishTime: util.formatTime(item.createdAt, 'YYYY-MM-DD'),
          conditionText: util.getConditionText(item.condition),
          statusText: util.getStatusText(item.status),
          categoryName: item.categoryName || ''
        });
      } else {
        wx.showToast({ title: '商品不存在', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 1500);
      }
    } catch (err) {
      this.setData({ loading: false });
      console.error('加载详情失败:', err);
    }
  },

  /**
   * 预览图片
   */
  previewImages(e) {
    const current = e.currentTarget.dataset.current;
    const images = this.data.item.images;
    const app = getApp();
    util.previewImage(images, current, app.globalData.baseUrl);
  },

  /**
   * 收藏/取消收藏
   */
  async toggleFav() {
    const app = getApp();
    if (!app.requireLogin()) return;

    const item = this.data.item;
    try {
      if (item.isFavorited) {
        await api.removeFavorite(item.id);
      } else {
        await api.addFavorite(item.id);
      }

      this.setData({
        'item.isFavorited': !item.isFavorited
      });

      wx.showToast({
        title: item.isFavorited ? '已取消收藏' : '已收藏',
        icon: 'success'
      });
    } catch (err) {
      console.error('收藏操作失败:', err);
    }
  },

  /**
   * 联系卖家
   */
  contactSeller() {
    const item = this.data.item;
    if (!item || !item.user) return;

    // 弹出联系方式
    wx.showModal({
      title: '联系卖家',
      content: `卖家: ${item.user.nickname}\n联系方式: ${item.contactInfo || '请通过站内私聊联系'}`,
      confirmText: '复制联系方式',
      success(res) {
        if (res.confirm && item.contactInfo) {
          wx.setClipboardData({
            data: item.contactInfo,
            success() {
              wx.showToast({ title: '已复制到剪贴板', icon: 'success' });
            }
          });
        }
      }
    });
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    const item = this.data.item;
    return {
      title: item ? item.title : '校园二手交易',
      path: `/pages/detail/detail?id=${item ? item.id : ''}`,
      imageUrl: item && item.images.length > 0 ? item.images[0] : ''
    };
  }
});
