/**
 * 搜索页
 * 功能：关键词搜索、搜索历史、结果分页
 */
const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    keyword: '',
    searched: false,
    history: [],

    // 搜索结果
    items: [],
    page: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    noMore: false
  },

  onLoad() {
    this.loadHistory();
  },

  /**
   * 加载搜索历史
   */
  loadHistory() {
    try {
      const history = wx.getStorageSync('searchHistory') || [];
      this.setData({ history });
    } catch (err) {
      // ignore
    }
  },

  /**
   * 保存搜索历史
   */
  saveHistory(keyword) {
    if (!keyword.trim()) return;
    let history = this.data.history;
    // 去重
    history = history.filter(h => h !== keyword);
    // 插到最前面
    history.unshift(keyword);
    // 最多保存10条
    history = history.slice(0, 10);
    this.setData({ history });
    wx.setStorageSync('searchHistory', history);
  },

  // ===== 输入处理 =====
  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  /**
   * 执行搜索（防抖）
   */
  doSearch: util.debounce(function () {
    const keyword = this.data.keyword.trim();
    if (!keyword) return;

    this.saveHistory(keyword);
    this.setData({
      searched: true,
      page: 1,
      items: [],
      noMore: false
    });
    this.searchItems();
  }, 300),

  /**
   * 搜索请求
   */
  async searchItems(append = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      const res = await api.getItems({
        keyword: this.data.keyword.trim(),
        page: this.data.page,
        pageSize: this.data.pageSize
      });

      if (res.code === 200) {
        const newItems = res.data.list;
        this.setData({
          items: append ? [...this.data.items, ...newItems] : newItems,
          total: res.data.pagination.total,
          noMore: newItems.length < this.data.pageSize
        });
      }
    } catch (err) {
      console.error('搜索失败:', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 从搜索历史点击搜索
   */
  searchFromHistory(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({ keyword, searched: true, page: 1, items: [], noMore: false });
    this.searchItems();
  },

  /**
   * 清空搜索框
   */
  clearSearch() {
    this.setData({ keyword: '', searched: false, items: [] });
  },

  /**
   * 清空搜索历史
   */
  clearHistory() {
    this.setData({ history: [] });
    wx.removeStorageSync('searchHistory');
  },

  /**
   * 返回
   */
  goBack() {
    wx.navigateBack();
  },

  /**
   * 上拉加载更多
   */
  onReachBottom() {
    if (this.data.loading || this.data.noMore || !this.data.searched) return;
    this.setData({ page: this.data.page + 1 });
    this.searchItems(true);
  },

  /**
   * 收藏/取消收藏
   */
  async onFavToggle(e) {
    const { itemId, isFavorited } = e.detail;
    try {
      if (isFavorited) {
        await api.removeFavorite(itemId);
      } else {
        await api.addFavorite(itemId);
      }

      const items = this.data.items.map(item => {
        if (item.id === itemId) {
          return { ...item, isFavorited: !isFavorited };
        }
        return item;
      });
      this.setData({ items });

      wx.showToast({
        title: isFavorited ? '已取消收藏' : '已收藏',
        icon: 'success',
        duration: 1500
      });
    } catch (err) {
      console.error('收藏操作失败:', err);
    }
  }
});
