/**
 * 分类路由 - 获取商品分类列表
 */
const express = require('express');
const router = express.Router();
const db = require('../config/db');

/**
 * GET /api/categories
 * 获取所有商品分类
 */
router.get('/', async (req, res) => {
  try {
    const [categories] = await db.query(
      'SELECT id, name, icon, sort_order FROM categories ORDER BY sort_order ASC'
    );

    res.json({
      code: 200,
      data: categories.map(c => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        sortOrder: c.sort_order
      }))
    });
  } catch (err) {
    console.error('获取分类错误:', err);
    res.status(500).json({ code: 500, message: '获取分类失败' });
  }
});

module.exports = router;
