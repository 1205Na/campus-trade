/**
 * 收藏路由 - 处理商品收藏/取消收藏
 */
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

/**
 * GET /api/favorites
 * 获取我的收藏列表（需登录）
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize) || 10, 50);
    const offset = (page - 1) * pageSize;

    const [items] = await db.query(
      `SELECT f.id AS fav_id, f.created_at AS fav_time,
              i.id, i.title, i.price, i.images, i.status, i.view_count,
              i.created_at, c.name AS category_name,
              u.nickname AS user_nickname, u.avatar_url AS user_avatar
       FROM favorites f
       JOIN items i ON f.item_id = i.id
       LEFT JOIN categories c ON i.category_id = c.id
       LEFT JOIN users u ON i.user_id = u.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.id, pageSize, offset]
    );

    const [countResult] = await db.query(
      'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
      [req.user.id]
    );

    const list = items.map(row => ({
      favId: row.fav_id,
      favTime: row.fav_time,
      id: row.id,
      title: row.title,
      price: parseFloat(row.price),
      images: JSON.parse(row.images || '[]'),
      status: row.status,
      viewCount: row.view_count,
      createdAt: row.created_at,
      categoryName: row.category_name,
      isFavorited: true,
      user: {
        nickname: row.user_nickname,
        avatarUrl: row.user_avatar
      }
    }));

    res.json({
      code: 200,
      data: {
        list,
        pagination: {
          page,
          pageSize,
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / pageSize)
        }
      }
    });
  } catch (err) {
    console.error('获取收藏列表错误:', err);
    res.status(500).json({ code: 500, message: '获取收藏列表失败' });
  }
});

/**
 * POST /api/favorites/:itemId
 * 添加收藏（需登录）
 */
router.post('/:itemId', authMiddleware, async (req, res) => {
  try {
    const itemId = parseInt(req.params.itemId);

    // 检查商品是否存在
    const [items] = await db.query('SELECT id FROM items WHERE id = ?', [itemId]);
    if (items.length === 0) {
      return res.status(404).json({ code: 404, message: '商品不存在' });
    }

    // 检查是否已收藏
    const [existing] = await db.query(
      'SELECT id FROM favorites WHERE user_id = ? AND item_id = ?',
      [req.user.id, itemId]
    );
    if (existing.length > 0) {
      return res.json({ code: 200, message: '已收藏', data: { isFavorited: true } });
    }

    await db.query(
      'INSERT INTO favorites (user_id, item_id) VALUES (?, ?)',
      [req.user.id, itemId]
    );

    res.json({ code: 200, message: '收藏成功', data: { isFavorited: true } });
  } catch (err) {
    console.error('添加收藏错误:', err);
    res.status(500).json({ code: 500, message: '收藏失败' });
  }
});

/**
 * DELETE /api/favorites/:itemId
 * 取消收藏（需登录）
 */
router.delete('/:itemId', authMiddleware, async (req, res) => {
  try {
    const itemId = parseInt(req.params.itemId);

    await db.query(
      'DELETE FROM favorites WHERE user_id = ? AND item_id = ?',
      [req.user.id, itemId]
    );

    res.json({ code: 200, message: '已取消收藏', data: { isFavorited: false } });
  } catch (err) {
    console.error('取消收藏错误:', err);
    res.status(500).json({ code: 500, message: '取消收藏失败' });
  }
});

module.exports = router;
