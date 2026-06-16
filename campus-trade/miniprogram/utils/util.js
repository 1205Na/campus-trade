/**
 * 工具函数库
 */

/**
 * 格式化时间
 * @param {string|Date} date - 日期
 * @param {string} format - 格式 (默认: 'YYYY-MM-DD HH:mm')
 * @returns {string}
 */
function formatTime(date, format = 'YYYY-MM-DD HH:mm') {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = d.getHours();
  const minute = d.getMinutes();
  const second = d.getSeconds();

  const pad = (n) => n.toString().padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', pad(month))
    .replace('DD', pad(day))
    .replace('HH', pad(hour))
    .replace('mm', pad(minute))
    .replace('ss', pad(second));
}

/**
 * 相对时间描述
 * @param {string|Date} date
 * @returns {string} 如 "3分钟前"、"2小时前"、"3天前"
 */
function timeAgo(date) {
  if (!date) return '';
  const now = Date.now();
  const past = new Date(date).getTime();
  const diff = now - past;

  if (diff < 0) return '刚刚';

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;
  if (months < 12) return `${months}个月前`;
  return formatTime(date, 'YYYY-MM-DD');
}

/**
 * 格式化价格
 * @param {number} price
 * @returns {string} 如 "99.00" 或 "99"
 */
function formatPrice(price) {
  if (price === null || price === undefined) return '0';
  const num = parseFloat(price);
  if (isNaN(num)) return '0';
  // 整数价格不显示小数
  return num % 1 === 0 ? num.toString() : num.toFixed(2);
}

/**
 * 商品成色映射
 */
const CONDITION_MAP = {
  1: '全新',
  2: '几乎全新',
  3: '有使用痕迹'
};

function getConditionText(condition) {
  return CONDITION_MAP[condition] || '未知';
}

/**
 * 商品状态映射
 */
const STATUS_MAP = {
  1: '在售',
  2: '已售',
  3: '已下架'
};

function getStatusText(status) {
  return STATUS_MAP[status] || '未知';
}

/**
 * 防抖函数
 * @param {Function} fn - 要执行的回调
 * @param {number} delay - 延迟毫秒数
 * @returns {Function}
 */
function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}

/**
 * 节流函数
 * @param {Function} fn - 要执行的回调
 * @param {number} interval - 间隔毫秒数
 * @returns {Function}
 */
function throttle(fn, interval = 300) {
  let lastTime = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastTime >= interval) {
      lastTime = now;
      fn.apply(this, args);
    }
  };
}

/**
 * 预览图片
 * @param {Array<string>} urls - 图片URL数组
 * @param {string} current - 当前显示的图片URL
 * @param {string} baseUrl - 基础URL前缀
 */
function previewImage(urls, current, baseUrl = '') {
  const fullUrls = urls.map(url => {
    if (url.startsWith('http')) return url;
    return baseUrl + url;
  });
  const currentUrl = current
    ? (current.startsWith('http') ? current : baseUrl + current)
    : fullUrls[0];

  wx.previewImage({
    urls: fullUrls,
    current: currentUrl
  });
}

module.exports = {
  formatTime,
  timeAgo,
  formatPrice,
  getConditionText,
  getStatusText,
  debounce,
  throttle,
  previewImage
};
