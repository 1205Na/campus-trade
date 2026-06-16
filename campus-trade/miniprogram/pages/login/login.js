/**
 * 登录页
 * 功能：微信一键登录
 */
Page({
  data: {
    loading: false
  },

  /**
   * 微信一键登录
   */
  handleWxLogin() {
    this.setData({ loading: true });

    const app = getApp();
    app.wxLogin((success) => {
      this.setData({ loading: false });
      if (success) {
        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: '登录失败，请重试', icon: 'none' });
      }
    });
  },

  /**
   * 跳过登录，返回上一页
   */
  skipLogin() {
    wx.navigateBack();
  }
});
