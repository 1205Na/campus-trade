/**
 * 首页 - 商品列表
 * 功能：分类浏览、排序、下拉刷新、上拉加载更多
 */
const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    // 分类
    categories: [],
    activeCategory: 0,

    // 排序
    sortType: 'newest',

    // 商品列表
    items: [],
    page: 1,
    pageSize: 10,
    total: 0,

    // 状态
    loading: false,
    noMore: false,
    refreshing: false
  },

  onLoad() {
    this.loadCategories();
    this.loadItems();
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({ refreshing: true, page: 1, noMore: false });
    this.loadItems().then(() => {
      wx.stopPullDownRefresh();
      this.setData({ refreshing: false });
    });
  },

  /**
   * 上拉加载更多
   */
  onReachBottom() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ page: this.data.page + 1 });
    this.loadItems(true);
  },

  /**
   * 加载分类
   */
  async loadCategories() {
    try {
      const res = await api.getCategories();
      if (res.code === 200) {
        this.setData({ categories: res.data });
      }
    } catch (err) {
      console.error('加载分类失败:', err);
    }
  },

  /**
   * 加载商品列表
   * @param {boolean} append - 是否追加（上拉加载更多）
   */
  async loadItems(append = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      const { activeCategory, sortType, page, pageSize } = this.data;
      const params = {
        page,
        pageSize,
        sort: sortType
      };
      if (activeCategory !== 0) {
        params.categoryId = activeCategory;
      }

      const res = await api.getItems(params);
      if (res.code === 200) {
        const newItems = res.data.list;
        this.setData({
          items: append ? [...this.data.items, ...newItems] : newItems,
          total: res.data.pagination.total,
          noMore: this.data.items.length + newItems.length >= res.data.pagination.total
                 || newItems.length < pageSize
        });
      }
    } catch (err) {
      console.error('加载商品失败:', err);
      if (append) {
        // 加载更多失败时回退页码
        this.setData({ page: this.data.page - 1 });
      }
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 切换分类
   */
  onCategoryChange(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    if (id === this.data.activeCategory) return;
    this.setData({
      activeCategory: id,
      page: 1,
      items: [],
      noMore: false
    });
    this.loadItems();
  },

  /**
   * 切换排序
   */
  onSortChange(e) {
    const sort = e.currentTarget.dataset.sort;
    if (sort === this.data.sortType) return;
    this.setData({
      sortType: sort,
      page: 1,
      items: [],
      noMore: false
    });
    this.loadItems();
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

      // 更新列表中的收藏状态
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
  },

  /**
   * 跳转搜索页
   */
  goSearch() {
    wx.navigateTo({ url: '/pages/search/search' });
  }
});
