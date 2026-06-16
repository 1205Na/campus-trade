/**
 * 文件上传路由 - 处理图片上传
 * 使用 multer 中间件处理 multipart/form-data
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware } = require('../middleware/auth');

// 配置multer存储
const storage = multer.diskStorage({
  // 上传目录
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  // 文件名：时间戳 + UUID + 原始扩展名
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${Date.now()}_${uuidv4().slice(0, 8)}${ext}`;
    cb(null, filename);
  }
});

// 文件过滤器：仅允许图片
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('仅支持 JPG、PNG、GIF、WebP 格式的图片'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB限制
    files: 9                     // 最多9张图片
  }
});

/**
 * POST /api/upload
 * 上传图片（需登录）
 * 请求: multipart/form-data, 字段名 "file"
 * 返回: { code: 200, data: { url: '/uploads/xxx.jpg' } }
 */
router.post('/', authMiddleware, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ code: 400, message: '图片大小不能超过10MB' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({ code: 400, message: '最多上传9张图片' });
        }
        return res.status(400).json({ code: 400, message: `上传错误: ${err.message}` });
      }
      return res.status(400).json({ code: 400, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ code: 400, message: '请选择要上传的图片' });
    }

    // 返回可访问的图片URL
    const url = `/uploads/${req.file.filename}`;

    res.json({
      code: 200,
      message: '上传成功',
      data: {
        url,
        filename: req.file.filename,
        size: req.file.size
      }
    });
  });
});

module.exports = router;
