/**
 * 发布商品页
 * 功能：选择图片、填写信息、发布/编辑商品
 */
const api = require('../../utils/api');

Page({
  data: {
    isEdit: false,
    editId: null,

    // 表单数据
    images: [],
    title: '',
    description: '',
    price: '',
    originalPrice: '',
    categoryId: 0,
    categoryNames: [],
    categories: [],
    selectedCategoryName: '',
    conditionIndex: 0,
    conditionOptions: ['全新', '几乎全新', '有使用痕迹'],
    location: '',
    contactInfo: '',

    submitting: false
  },

  onLoad(options) {
    this.loadCategories();

    // 如果是编辑模式
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id });
      this.loadItemData(options.id);
      wx.setNavigationBarTitle({ title: '编辑商品' });
    } else {
      // 检查登录
      const app = getApp();
      if (!app.requireLogin()) return;
    }
  },

  /**
   * 加载分类选项
   */
  async loadCategories() {
    try {
      const res = await api.getCategories();
      if (res.code === 200) {
        this.setData({
          categories: res.data,
          categoryNames: res.data.map(c => c.name)
        });
      }
    } catch (err) {
      console.error('加载分类失败:', err);
    }
  },

  /**
   * 加载待编辑的商品数据
   */
  async loadItemData(id) {
    try {
      const res = await api.getItemDetail(id);
      if (res.code === 200) {
        const item = res.data;
        this.setData({
          images: item.images || [],
          title: item.title,
          description: item.description || '',
          price: String(item.price),
          originalPrice: item.originalPrice ? String(item.originalPrice) : '',
          categoryId: item.categoryId,
          selectedCategoryName: item.categoryName,
          conditionIndex: (item.condition || 1) - 1,
          location: item.location || '',
          contactInfo: item.contactInfo || ''
        });
      }
    } catch (err) {
      console.error('加载商品数据失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  /**
   * 选择图片
   */
  chooseImage() {
    const remain = 9 - this.data.images.length;
    wx.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        // 先显示本地图片，再逐张上传
        const tempPaths = res.tempFilePaths;
        this.setData({
          images: [...this.data.images, ...tempPaths]
        });

        // 上传图片到服务器
        this.uploadImages(tempPaths);
      }
    });
  },

  /**
   * 上传图片
   */
  async uploadImages(tempPaths) {
    wx.showLoading({ title: '上传图片中...' });
    const uploadedUrls = [];

    for (const path of tempPaths) {
      try {
        const res = await api.uploadImage(path);
        if (res.code === 200) {
          uploadedUrls.push(res.data.url);
        }
      } catch (err) {
        console.error('上传失败:', err);
      }
    }
    wx.hideLoading();

    // 用服务器URL替换本地临时路径
    if (uploadedUrls.length > 0) {
      const images = this.data.images.map(img => {
        // 如果是临时路径且已上传成功，替换为服务器URL
        if (tempPaths.includes(img)) {
          const idx = tempPaths.indexOf(img);
          return uploadedUrls[idx] || img;
        }
        return img;
      });
      this.setData({ images });
      wx.showToast({ title: `成功上传${uploadedUrls.length}张`, icon: 'success' });
    }
  },

  /**
   * 删除图片
   */
  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images;
    images.splice(index, 1);
    this.setData({ images });
  },

  // ===== 表单输入处理 =====
  onTitleInput(e) { this.setData({ title: e.detail.value }); },
  onDescInput(e) { this.setData({ description: e.detail.value }); },
  onPriceInput(e) { this.setData({ price: e.detail.value }); },
  onOrigPriceInput(e) { this.setData({ originalPrice: e.detail.value }); },
  onLocationInput(e) { this.setData({ location: e.detail.value }); },
  onContactInput(e) { this.setData({ contactInfo: e.detail.value }); },

  onCategoryChange(e) {
    const idx = parseInt(e.detail.value);
    this.setData({
      categoryId: this.data.categories[idx].id,
      selectedCategoryName: this.data.categories[idx].name
    });
  },

  onConditionChange(e) {
    this.setData({ conditionIndex: parseInt(e.detail.value) });
  },

  /**
   * 提交发布/修改
   */
  async submitPublish() {
    // 参数校验
    const { title, price, categoryId, images } = this.data;
    if (!title.trim()) {
      return wx.showToast({ title: '请输入商品标题', icon: 'none' });
    }
    if (title.trim().length < 2) {
      return wx.showToast({ title: '标题至少2个字', icon: 'none' });
    }
    if (!price || parseFloat(price) <= 0) {
      return wx.showToast({ title: '请输入有效的价格', icon: 'none' });
    }
    if (!categoryId) {
      return wx.showToast({ title: '请选择商品分类', icon: 'none' });
    }
    if (images.length === 0) {
      return wx.showToast({ title: '请至少上传一张图片', icon: 'none' });
    }

    // 检查是否有未上传的本地图片
    const hasTempImage = images.some(img => img.startsWith('wxfile://') || img.startsWith('http://tmp/'));
    if (hasTempImage) {
      return wx.showToast({ title: '图片还在上传中，请稍候', icon: 'none' });
    }

    this.setData({ submitting: true });

    const data = {
      title: title.trim(),
      description: this.data.description.trim(),
      price: parseFloat(price),
      originalPrice: this.data.originalPrice ? parseFloat(this.data.originalPrice) : null,
      categoryId,
      images,
      condition: this.data.conditionIndex + 1,
      location: this.data.location.trim(),
      contactType: 1,
      contactInfo: this.data.contactInfo.trim()
    };

    try {
      let res;
      if (this.data.isEdit) {
        res = await api.updateItem(this.data.editId, data);
      } else {
        res = await api.publishItem(data);
      }

      if (res.code === 200) {
        wx.showToast({
          title: this.data.isEdit ? '修改成功' : '发布成功',
          icon: 'success'
        });
        setTimeout(() => {
          wx.switchTab({ url: '/pages/index/index' });
        }, 1500);
      }
    } catch (err) {
      console.error('发布失败:', err);
    } finally {
      this.setData({ submitting: false });
    }
  }
});
