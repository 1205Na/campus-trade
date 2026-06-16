/**
 * 生成系统整体架构图 SVG
 * 浏览器打开后右键另存为 PNG 即可
 */
const fs = require('fs');

const W = 1200;
const H = 900;

// 颜色方案
const C = {
  bg: '#F8FAFC',
  border: '#E2E8F0',
  text: '#1E293B',
  muted: '#64748B',
  white: '#FFFFFF',
  miniBg: '#E8F5E9',
  miniBorder: '#4CAF50',
  miniTitle: '#2E7D32',
  serverBg: '#E3F2FD',
  serverBorder: '#2196F3',
  serverTitle: '#1565C0',
  dataBg: '#FFF3E0',
  dataBorder: '#FF9800',
  dataTitle: '#E65100',
  arrow: '#94A3B8',
  layerLabel: '#475569',
  // Mini Program 内部组件
  compBg: '#C8E6C9',
  compText: '#1B5E20',
  // Server 内部组件
  midBg: '#BBDEFB',
  midText: '#0D47A1',
  // Data 内部组件
  storeBg: '#FFE0B2',
  storeText: '#BF360C',
};

function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

let svg = '';

function add(s) { svg += s + '\n'; }

// SVG header
add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
add(`<defs>`);
// 阴影
add(`<filter id="shadow" x="-5%" y="-5%" width="115%" height="115%">`);
add(`<feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000" flood-opacity="0.1"/>`);
add(`</filter>`);
add(`<filter id="shadowSm" x="-5%" y="-5%" width="115%" height="115%">`);
add(`<feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000" flood-opacity="0.08"/>`);
add(`</filter>`);
// 渐变
add(`<linearGradient id="gradMini" x1="0" y1="0" x2="1" y2="1">`);
add(`<stop offset="0%" stop-color="#E8F5E9"/><stop offset="100%" stop-color="#C8E6C9"/>`);
add(`</linearGradient>`);
add(`<linearGradient id="gradServer" x1="0" y1="0" x2="1" y2="1">`);
add(`<stop offset="0%" stop-color="#E3F2FD"/><stop offset="100%" stop-color="#BBDEFB"/>`);
add(`</linearGradient>`);
add(`<linearGradient id="gradData" x1="0" y1="0" x2="1" y2="1">`);
add(`<stop offset="0%" stop-color="#FFF3E0"/><stop offset="100%" stop-color="#FFE0B2"/>`);
add(`</linearGradient>`);
// 箭头
add(`<marker id="arrowDown" markerWidth="10" markerHeight="10" refX="5" refY="10" orient="auto">`);
add(`<path d="M0,0 L5,10 L10,0" fill="none" stroke="#64748B" stroke-width="1.5"/>`);
add(`</marker>`);
add(`<marker id="arrowDownOrange" markerWidth="10" markerHeight="10" refX="5" refY="10" orient="auto">`);
add(`<path d="M0,0 L5,10 L10,0" fill="none" stroke="#E65100" stroke-width="1.5"/>`);
add(`</marker>`);
add(`</defs>`);

// 背景
add(`<rect width="${W}" height="${H}" fill="${C.bg}" rx="12"/>`);

// ============ 标题 ============
add(`<text x="${W/2}" y="38" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="22" font-weight="bold" fill="${C.text}">校园二手交易平台 — 系统整体架构图</text>`);
add(`<line x1="${W/2-200}" y1="48" x2="${W/2+200}" y2="48" stroke="${C.border}" stroke-width="2"/>`);

// ============ 三层架构布局 ============
const marginX = 30;
const boxW = 370;
const layerH = 230;
const gapY = 20;
const layerTitleH = 28;

// 层的位置
const y1 = 70;
const y2 = y1 + layerH + gapY + layerTitleH;
const y3 = y2 + layerH + gapY + layerTitleH;

// 层标签
const layerLabelX = 8;

// ============ 第一层：展示层 (微信小程序) ============
const l1x = marginX;
const l1w = W - marginX * 2;

add(`<!-- 展示层 -->`);
add(`<rect x="${l1x}" y="${y1}" width="${l1w}" height="${layerH}" rx="10" fill="url(#gradMini)" stroke="${C.miniBorder}" stroke-width="2" filter="url(#shadow)"/>`);
add(`<rect x="${l1x}" y="${y1}" width="${l1w}" height="${layerTitleH}" rx="10" fill="${C.miniBorder}"/>`);
add(`<rect x="${l1x}" y="${y1+12}" width="${l1w}" height="${layerTitleH-12}" fill="${C.miniBorder}"/>`);
add(`<text x="${l1x}+20" y="${y1+20}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="14" font-weight="bold" fill="white">📱 展示层 — 微信小程序前端</text>`);

// 小程序内部组件
const miniComps = [
  { x: 60, y: y1+45, w: 155, h: 55, title: '首页 (index)', desc: '商品列表·分类筛选·排序', color: '#A5D6A7' },
  { x: 230, y: y1+45, w: 155, h: 55, title: '详情页 (detail)', desc: '图片轮播·收藏·联系卖家', color: '#A5D6A7' },
  { x: 400, y: y1+45, w: 155, h: 55, title: '发布页 (publish)', desc: '图片上传·表单提交', color: '#A5D6A7' },
  { x: 570, y: y1+45, w: 155, h: 55, title: '个人中心 (mine)', desc: '我的发布·收藏·设置', color: '#A5D6A7' },
  { x: 740, y: y1+45, w: 155, h: 55, title: '搜索页 (search)', desc: '关键词搜索·结果展示', color: '#A5D6A7' },
  { x: 910, y: y1+45, w: 155, h: 55, title: '登录页 (login)', desc: '微信授权·Token获取', color: '#A5D6A7' },
];

miniComps.forEach(c => {
  add(`<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="6" fill="${c.color}" stroke="#66BB6A" stroke-width="1" filter="url(#shadowSm)"/>`);
  add(`<text x="${c.x + c.w/2}" y="${c.y+22}" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#1B5E20">${esc(c.title)}</text>`);
  add(`<text x="${c.x + c.w/2}" y="${c.y+40}" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#33691E">${esc(c.desc)}</text>`);
});

// 第二行：公共组件和工具
add(`<rect x="60" y="${y1+112}" width="500" height="52" rx="6" fill="#C8E6C9" stroke="#81C784" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="75" y="${y1+133}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#2E7D32">🧩 公共组件</text>`);
add(`<text x="75" y="${y1+152}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#1B5E20">商品卡片 (item-card)·空状态·加载更多</text>`);

add(`<rect x="575" y="${y1+112}" width="500" height="52" rx="6" fill="#C8E6C9" stroke="#81C784" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="590" y="${y1+133}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#2E7D32">🛠 工具层</text>`);
add(`<text x="590" y="${y1+152}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#1B5E20">api.js (网络请求封装)·util.js (时间格式化·成色映射等)</text>`);

// 第三行：小程序底层
add(`<rect x="60" y="${y1+176}" width="1010" height="38" rx="6" fill="#E8F5E9" stroke="#A5D6A7" stroke-width="1" stroke-dasharray="4,3"/>`);
add(`<text x="75" y="${y1+199}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="10" fill="#2E7D32">微信原生能力：wx.request·wx.login·wx.chooseImage·wx.uploadFile·wx.navigateTo·wx.setStorageSync·wx.showToast</text>`);

// 箭头：展示层 → 业务层
add(`<line x1="${W/2}" y1="${y1+layerH}" x2="${W/2}" y2="${y2-2}" stroke="${C.arrow}" stroke-width="2" marker-end="url(#arrowDown)" stroke-dasharray="6,3"/>`);
add(`<text x="${W/2+15}" y="${y1+layerH+20}" font-family="Consolas, monospace" font-size="9" fill="${C.muted}">HTTP / HTTPS (JSON + JWT Token)</text>`);

// ============ 第二层：业务逻辑层 (Node.js) ============
add(`<!-- 业务逻辑层 -->`);
add(`<rect x="${l1x}" y="${y2}" width="${l1w}" height="${layerH}" rx="10" fill="url(#gradServer)" stroke="${C.serverBorder}" stroke-width="2" filter="url(#shadow)"/>`);
add(`<rect x="${l1x}" y="${y2}" width="${l1w}" height="${layerTitleH}" rx="10" fill="${C.serverBorder}"/>`);
add(`<rect x="${l1x}" y="${y2+12}" width="${l1w}" height="${layerTitleH-12}" fill="${C.serverBorder}"/>`);
add(`<text x="${l1x}+20" y="${y2+20}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="14" font-weight="bold" fill="white">⚙️ 业务逻辑层 — Node.js + Express 后端</text>`);

// 中间件
add(`<rect x="60" y="${y2+42}" width="320" height="52" rx="6" fill="#BBDEFB" stroke="#64B5F6" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="75" y="${y2+62}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#0D47A1">🔐 中间件层 (Middleware)</text>`);
add(`<text x="75" y="${y2+82}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#1565C0">CORS跨域处理·JSON解析·JWT认证(authMiddleware)·请求日志·静态文件服务(/uploads)</text>`);

// 路由层
add(`<rect x="395" y="${y2+42}" width="675" height="52" rx="6" fill="#BBDEFB" stroke="#64B5F6" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="410" y="${y2+62}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#0D47A1">🚦 路由层 (Routes) — RESTful API</text>`);
add(`<text x="410" y="${y2+82}" font-family="Consolas, monospace" font-size="9" fill="#1565C0">/api/users (登录·资料) | /api/items (CRUD·列表·搜索·我的) | /api/categories (分类) | /api/favorites (收藏) | /api/upload (图片上传)</text>`);

// 业务处理 + 文件上传详情
add(`<rect x="60" y="${y2+106}" width="500" height="52" rx="6" fill="#BBDEFB" stroke="#64B5F6" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="75" y="${y2+126}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#0D47A1">📦 业务处理</text>`);
add(`<text x="75" y="${y2+146}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#1565C0">参数校验·分页计算·JSON序列化·联表查询·收藏状态标记·浏览次数累加</text>`);

add(`<rect x="575" y="${y2+106}" width="495" height="52" rx="6" fill="#BBDEFB" stroke="#64B5F6" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="590" y="${y2+126}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#0D47A1">🖼 文件上传 (Multer)</text>`);
add(`<text x="590" y="${y2+146}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#1565C0">格式校验(JPEG/PNG/GIF/WebP)·大小限制10MB·UUID重命名·uploads目录存储</text>`);

// 底层能力
add(`<rect x="60" y="${y2+170}" width="1010" height="38" rx="6" fill="#E3F2FD" stroke="#90CAF9" stroke-width="1" stroke-dasharray="4,3"/>`);
add(`<text x="75" y="${y2+193}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="10" fill="#1565C0">运行环境：Node.js · Express 4.x · sql.js (WebAssembly) · multer · jsonwebtoken · uuid · cors</text>`);

// 箭头：业务层 → 数据层
add(`<line x1="${W/2}" y1="${y2+layerH}" x2="${W/2}" y2="${y3-2}" stroke="#E65100" stroke-width="2" marker-end="url(#arrowDownOrange)" stroke-dasharray="6,3"/>`);
add(`<text x="${W/2+15}" y="${y2+layerH+20}" font-family="Consolas, monospace" font-size="9" fill="#E65100">SQL 查询 (sql.js Prepared Statement)</text>`);

// ============ 第三层：数据层 (SQLite) ============
add(`<!-- 数据层 -->`);
add(`<rect x="${l1x}" y="${y3}" width="${l1w}" height="${layerH}" rx="10" fill="url(#gradData)" stroke="${C.dataBorder}" stroke-width="2" filter="url(#shadow)"/>`);
add(`<rect x="${l1x}" y="${y3}" width="${l1w}" height="${layerTitleH}" rx="10" fill="${C.dataBorder}"/>`);
add(`<rect x="${l1x}" y="${y3+12}" width="${l1w}" height="${layerTitleH-12}" fill="${C.dataBorder}"/>`);
add(`<text x="${l1x}+20" y="${y3+20}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="14" font-weight="bold" fill="white">🗄️ 数据层 — SQLite 数据库</text>`);

// 四个表
const tables = [
  { x: 60, title: 'users (用户表)', fields: 'id·openid·nickname·avatar_url·phone·school·gender·created_at·updated_at', pk: 'id INTEGER PRIMARY KEY' },
  { x: 320, title: 'categories (分类表)', fields: 'id·name·icon·sort_order·created_at', pk: 'id INTEGER PRIMARY KEY' },
  { x: 545, title: 'items (商品表)', fields: 'id·title·description·price·original_price·category_id(FK)·user_id(FK)·images·condition·status·view_count·location·contact_type·contact_info·created_at·updated_at', pk: 'id INTEGER PRIMARY KEY' },
  { x: 815, title: 'favorites (收藏表)', fields: 'id·user_id(FK)·item_id(FK)·created_at', pk: 'UNIQUE(user_id,item_id)' },
];

tables.forEach(t => {
  add(`<rect x="${t.x}" y="${y3+42}" width="245" height="72" rx="6" fill="#FFE0B2" stroke="#FFB74D" stroke-width="1" filter="url(#shadowSm)"/>`);
  add(`<text x="${t.x+12}" y="${y3+62}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#E65100">📋 ${esc(t.title)}</text>`);
  add(`<text x="${t.x+12}" y="${y3+80}" font-family="Consolas, monospace" font-size="8" fill="#BF360C">🔑 ${esc(t.pk)}</text>`);
  add(`<text x="${t.x+12}" y="${y3+98}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="8" fill="#E65100">${esc(t.fields)}</text>`);
});

// 数据库底层
add(`<rect x="60" y="${y3+126}" width="1010" height="55" rx="6" fill="#FFF3E0" stroke="#FFCC80" stroke-width="1" filter="url(#shadowSm)"/>`);
add(`<text x="75" y="${y3+148}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="11" font-weight="bold" fill="#E65100">💾 存储机制</text>`);
add(`<text x="75" y="${y3+168}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="9" fill="#BF360C">sql.js (WebAssembly版SQLite)·WAL日志模式·外键约束·数据文件: campus_trade.db·自动持久化到磁盘</text>`);

// 数据流标注
add(`<rect x="60" y="${y3+193}" width="1010" height="20" rx="4" fill="#FFF8E1" stroke="#FFE082" stroke-width="0.5"/>`);
add(`<text x="75" y="${y3+207}" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="8" fill="#E65100">数据流: 用户操作 → wx.request → Express路由 → SQL查询(Prepared Statement) → SQLite文件 → JSON响应 → 页面渲染</text>`);

// ============ 图例 ============
const legendY = y3 + layerH + 20;
add(`<text x="${W/2}" y="${legendY+16}" text-anchor="middle" font-family="Microsoft YaHei, SimHei, sans-serif" font-size="12" font-weight="bold" fill="${C.text}">图 3.1  系统整体架构图（三层架构 + 数据流向）</text>`);

add(`</svg>`);

fs.writeFileSync('c:/Users/asus/Desktop/First File/系统架构图.svg', svg);
console.log('✅ SVG 架构图已生成');
console.log('📁 c:/Users/asus/Desktop/First File/系统架构图.svg');
console.log('💡 用浏览器打开后可查看任意缩放级别，Ctrl+S 另存为 PNG');
