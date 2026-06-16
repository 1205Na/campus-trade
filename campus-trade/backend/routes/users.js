/**
 * 用户路由 - 处理登录、获取/更新用户信息
 */
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { generateToken, authMiddleware } = require('../middleware/auth');

/**
 * POST /api/users/login
 * 微信登录接口
 * 请求体: { code: 'wx.login()返回的code', nickname: '', avatarUrl: '' }
 * 说明: 实际项目中code需通过微信服务端API换取openid
 *       本项目为演示，使用code直接作为openid标识
 */
router.post('/login', async (req, res) => {
  try {
    const { code, nickname, avatarUrl } = req.body;

    if (!code) {
      return res.status(400).json({ code: 400, message: '缺少登录凭证code' });
    }

    // ====== 微信登录流程（课程演示简化版） ======
    // 实际项目中应调用微信接口:
    // GET https://api.weixin.qq.com/sns/jscode2session?appid=APPID&secret=SECRET&js_code=code&grant_type=authorization_code
    // 返回 { openid, session_key, unionid }
    // 本项目为演示，使用code作为模拟openid
    const mockOpenid = 'wx_user_' + code.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);

    // ====== 查找或创建用户 ======
    const [users] = await db.query(
      'SELECT * FROM users WHERE openid = ?',
      [mockOpenid]
    );

    let user;
    if (users.length === 0) {
      // 新用户注册
      const [result] = await db.query(
        'INSERT INTO users (openid, nickname, avatar_url) VALUES (?, ?, ?)',
        [mockOpenid, nickname || '微信用户', avatarUrl || '']
      );
      user = { id: result.insertId, openid: mockOpenid, nickname: nickname || '微信用户' };
      console.log(`✅ 新用户注册: ${user.nickname} (ID: ${user.id})`);
    } else {
      user = users[0];
      // 更新用户信息
      if (nickname || avatarUrl) {
        await db.query(
          'UPDATE users SET nickname = ?, avatar_url = ? WHERE id = ?',
          [nickname || user.nickname, avatarUrl || user.avatar_url, user.id]
        );
        user.nickname = nickname || user.nickname;
        user.avatar_url = avatarUrl || user.avatar_url;
      }
      console.log(`👤 用户登录: ${user.nickname} (ID: ${user.id})`);
    }

    // 生成JWT Token
    const token = generateToken(user);

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatarUrl: user.avatar_url,
          phone: user.phone || '',
          school: user.school || ''
        }
      }
    });
  } catch (err) {
    console.error('登录错误:', err);
    res.status(500).json({ code: 500, message: '登录失败，请稍后重试' });
  }
});

/**
 * GET /api/users/profile
 * 获取当前用户信息（需登录）
 */
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, openid, nickname, avatar_url, phone, school, gender, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ code: 404, message: '用户不存在' });
    }

    const user = users[0];
    // 统计用户发布的商品数量
    const [itemCount] = await db.query(
      'SELECT COUNT(*) as total FROM items WHERE user_id = ?',
      [user.id]
    );
    // 统计收藏数量
    const [favCount] = await db.query(
      'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
      [user.id]
    );

    res.json({
      code: 200,
      data: {
        id: user.id,
        nickname: user.nickname,
        avatarUrl: user.avatar_url,
        phone: user.phone || '',
        school: user.school || '',
        gender: user.gender,
        itemCount: itemCount[0].total,
        favCount: favCount[0].total,
        createdAt: user.created_at
      }
    });
  } catch (err) {
    console.error('获取用户信息错误:', err);
    res.status(500).json({ code: 500, message: '获取用户信息失败' });
  }
});

/**
 * PUT /api/users/profile
 * 更新用户信息（需登录）
 */
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { nickname, avatarUrl, phone, school, gender } = req.body;

    await db.query(
      'UPDATE users SET nickname = ?, avatar_url = ?, phone = ?, school = ?, gender = ? WHERE id = ?',
      [
        nickname || '微信用户',
        avatarUrl || '',
        phone || '',
        school || '',
        gender || 0,
        req.user.id
      ]
    );

    res.json({ code: 200, message: '更新成功' });
  } catch (err) {
    console.error('更新用户信息错误:', err);
    res.status(500).json({ code: 500, message: '更新用户信息失败' });
  }
});

module.exports = router;
