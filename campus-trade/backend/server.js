/**
 * 校园二手交易平台 - 后端服务入口
 * 技术栈: Node.js + Express + MySQL
 * 功能: 提供RESTful API，处理用户认证、商品管理、收藏、文件上传等
 */
const express = require('express');
const cors = require('cors');
const path = require('path');

// 引入路由模块
const usersRouter = require('./routes/users');
const itemsRouter = require('./routes/items');
const categoriesRouter = require('./routes/categories');
const favoritesRouter = require('./routes/favorites');
const uploadRouter = require('./routes/upload');

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== 中间件配置 ====================

// 跨域处理
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 解析JSON请求体
app.use(express.json({ limit: '10mb' }));
// 解析URL编码的请求体
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（上传的图片）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 请求日志中间件
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// ==================== 路由注册 ====================

app.use('/api/users', usersRouter);           // 用户相关
app.use('/api/items', itemsRouter);           // 商品相关
app.use('/api/categories', categoriesRouter); // 分类相关
app.use('/api/favorites', favoritesRouter);   // 收藏相关
app.use('/api/upload', uploadRouter);         // 文件上传

// ==================== 全局错误处理 ====================

// 404处理
app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' });
});

// 全局异常捕获
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ==================== 启动服务 ====================

app.listen(PORT, () => {
  console.log('========================================');
  console.log(`  🎓 校园二手交易平台后端服务`);
  console.log(`  📡 服务地址: http://localhost:${PORT}`);
  console.log(`  📋 API基础路径: http://localhost:${PORT}/api`);
  console.log(`  🕐 启动时间: ${new Date().toLocaleString()}`);
  console.log('========================================');
});
