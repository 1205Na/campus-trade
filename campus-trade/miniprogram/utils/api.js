/**
 * API请求封装 - 统一管理后端接口调用
 * 功能：请求拦截、Token注入、错误处理、响应格式化
 */

// 获取App实例
const app = getApp();

// 后端API基础地址
const BASE_URL = app ? app.globalData.baseUrl : 'http://localhost:3000';

/**
 * 发起HTTP请求
 * @param {string} url - 接口路径(不含baseUrl)
 * @param {object} options - 请求配置
 * @returns {Promise} 返回响应数据
 */
function request(url, options = {}) {
  const {
    method = 'GET',
    data = {},
    needAuth = false,
    showLoading = false,
    loadingText = '加载中...'
  } = options;

  // 显示loading
  if (showLoading) {
    wx.showLoading({ title: loadingText, mask: true });
  }

  // 构建请求头
  const header = {
    'Content-Type': 'application/json'
  };

  // 需要认证的接口注入Token
  if (needAuth) {
    const token = app ? app.globalData.token : wx.getStorageSync('token');
    if (token) {
      header['Authorization'] = `Bearer ${token}`;
    }
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header,
      success(res) {
        if (showLoading) wx.hideLoading();

        // HTTP状态码为2xx
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        }
        // 401未授权 → 跳转登录
        else if (res.statusCode === 401) {
          wx.showToast({ title: '请先登录', icon: 'none' });
          wx.navigateTo({ url: '/pages/login/login' });
          reject(res.data);
        }
        // 其他错误
        else {
          wx.showToast({
            title: res.data.message || '请求失败',
            icon: 'none'
          });
          reject(res.data);
        }
      },
      fail(err) {
        if (showLoading) wx.hideLoading();
        console.error('网络请求失败:', err);
        wx.showToast({
          title: '网络异常，请检查网络连接',
          icon: 'none',
          duration: 2000
        });
        reject(err);
      }
    });
  });
}

/**
 * GET请求
 */
function get(url, params = {}, needAuth = false) {
  // 拼接查询参数
  const queryStr = Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map(key => `${key}=${encodeURIComponent(params[key])}`)
    .join('&');

  const fullUrl = queryStr ? `${url}?${queryStr}` : url;
  return request(fullUrl, { method: 'GET', needAuth });
}

/**
 * POST请求
 */
function post(url, data = {}, needAuth = false) {
  return request(url, { method: 'POST', data, needAuth });
}

/**
 * PUT请求
 */
function put(url, data = {}, needAuth = false) {
  return request(url, { method: 'PUT', data, needAuth });
}

/**
 * DELETE请求
 */
function del(url, needAuth = false) {
  return request(url, { method: 'DELETE', needAuth });
}

// ==================== 用户相关API ====================

/**
 * 微信登录
 */
function login(code, nickname, avatarUrl) {
  return post('/api/users/login', { code, nickname, avatarUrl });
}

/**
 * 获取用户信息
 */
function getUserProfile() {
  return get('/api/users/profile', {}, true);
}

/**
 * 更新用户信息
 */
function updateUserProfile(data) {
  return put('/api/users/profile', data, true);
}

// ==================== 商品相关API ====================

/**
 * 获取商品列表
 */
function getItems(params = {}) {
  return get('/api/items', params);
}

/**
 * 获取商品详情
 */
function getItemDetail(id) {
  return get(`/api/items/${id}`, {}, false);
}

/**
 * 发布商品
 */
function publishItem(data) {
  return post('/api/items', data, true);
}

/**
 * 编辑商品
 */
function updateItem(id, data) {
  return put(`/api/items/${id}`, data, true);
}

/**
 * 删除商品
 */
function deleteItem(id) {
  return del(`/api/items/${id}`, true);
}

/**
 * 获取我的发布
 */
function getMyItems(params = {}) {
  return get('/api/items/my', params, true);
}

// ==================== 分类相关API ====================

/**
 * 获取分类列表
 */
function getCategories() {
  return get('/api/categories');
}

// ==================== 收藏相关API ====================

/**
 * 收藏商品
 */
function addFavorite(itemId) {
  return post(`/api/favorites/${itemId}`, {}, true);
}

/**
 * 取消收藏
 */
function removeFavorite(itemId) {
  return del(`/api/favorites/${itemId}`, true);
}

/**
 * 获取收藏列表
 */
function getFavorites(params = {}) {
  return get('/api/favorites', params, true);
}

// ==================== 上传相关API ====================

/**
 * 上传图片
 * @param {string} filePath - 图片临时路径
 * @returns {Promise}
 */
function uploadImage(filePath) {
  return new Promise((resolve, reject) => {
    const token = app ? app.globalData.token : wx.getStorageSync('token');

    wx.uploadFile({
      url: `${BASE_URL}/api/upload`,
      filePath,
      name: 'file',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success(res) {
        try {
          const data = JSON.parse(res.data);
          if (data.code === 200) {
            resolve(data);
          } else {
            wx.showToast({ title: data.message || '上传失败', icon: 'none' });
            reject(data);
          }
        } catch (e) {
          reject(e);
        }
      },
      fail(err) {
        wx.showToast({ title: '上传失败，请重试', icon: 'none' });
        reject(err);
      }
    });
  });
}

module.exports = {
  login,
  getUserProfile,
  updateUserProfile,
  getItems,
  getItemDetail,
  publishItem,
  updateItem,
  deleteItem,
  getMyItems,
  getCategories,
  addFavorite,
  removeFavorite,
  getFavorites,
  uploadImage
};
