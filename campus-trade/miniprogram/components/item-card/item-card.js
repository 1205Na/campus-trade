/**
 * 商品卡片组件
 * 属性:
 *   item - 商品数据对象
 *   showFav - 是否显示收藏按钮
 *   showMeta - 是否显示发布者信息
 * 事件:
 *   tap - 点击卡片
 *   favtoggle - 收藏/取消收藏
 */
const util = require('../../utils/util');

Component({
  properties: {
    item: {
      type: Object,
      value: null,
      observer(newVal) {
        if (newVal) {
          this.updateDisplay();
        }
      }
    },
    showFav: {
      type: Boolean,
      value: true
    },
    showMeta: {
      type: Boolean,
      value: true
    }
  },

  data: {
    conditionText: '',
    timeAgo: ''
  },

  lifetimes: {
    attached() {
      this.updateDisplay();
    }
  },

  methods: {
    /**
     * 更新展示数据
     */
    updateDisplay() {
      const item = this.properties.item;
      if (!item) return;

      this.setData({
        conditionText: util.getConditionText(item.condition),
        timeAgo: util.timeAgo(item.createdAt)
      });
    },

    /**
     * 点击卡片 → 跳转详情页
     */
    onTap() {
      const item = this.properties.item;
      if (!item) return;

      wx.navigateTo({
        url: `/pages/detail/detail?id=${item.id}`
      });
    },

    /**
     * 收藏/取消收藏
     */
    onFavToggle() {
      const item = this.properties.item;
      if (!item) return;

      // 检查登录状态
      const app = getApp();
      if (!app.globalData.isLogin) {
        wx.navigateTo({ url: '/pages/login/login' });
        return;
      }

      // 触发事件给父组件处理
      this.triggerEvent('favtoggle', {
        itemId: item.id,
        isFavorited: item.isFavorited
      });
    }
  }
});
