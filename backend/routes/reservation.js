const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// 提交预约申请（原有）
router.post('/', async (req, res) => {
  const { user_id, eq_id, start_time, end_time } = req.body;
  
  if (!user_id || !eq_id || !start_time || !end_time) {
    return res.status(400).json({ message: '缺少必填参数（user_id/eq_id/start_time/end_time）' });
  }

  try {
    const [conflict] = await pool.query(
      'SELECT * FROM t_reservation WHERE eq_id = ? AND status != "rejected" AND ((start_time <= ? AND end_time >= ?) OR (start_time <= ? AND end_time >= ?))',
      [eq_id, start_time, start_time, end_time, end_time]
    );
    if (conflict.length > 0) return res.status(400).json({ message: '该设备此时间段已被预约' });
    
    const [result] = await pool.query(
      'INSERT INTO t_reservation (user_id, eq_id, start_time, end_time, status, submit_time) VALUES (?, ?, ?, ?, "pending", NOW())',
      [user_id, eq_id, start_time, end_time]
    );
    res.status(201).json({ message: '预约申请提交成功', reserveId: result.insertId });
  } catch (err) {
    console.error('提交预约失败:', err);
    res.status(500).json({ message: '提交预约失败', err: err.message });
  }
});

// 审核预约（管理员）（原有）
router.put('/review/:reserveId', async (req, res) => {
  const { reserveId } = req.params;
  const { status, reject_reason } = req.body;
  try {
    await pool.query(
      'UPDATE t_reservation SET status = ?, reject_reason = ?, review_time = NOW() WHERE reserve_id = ?',
      [status, reject_reason, reserveId]
    );
    res.status(200).json({ message: '预约审核完成' });
  } catch (err) {
    res.status(500).json({ message: '审核预约失败', err: err.message });
  }
});

// 获取用户预约记录（原有）
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT r.*, e.eq_name, e.model, e.lab_location 
      FROM t_reservation r 
      LEFT JOIN t_equipment e ON r.eq_id = e.eq_id 
      WHERE r.user_id = ?
      ORDER BY r.submit_time DESC
    `, [userId]);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: '获取预约记录失败', err: err.message });
  }
});

// 获取所有预约记录（管理员）（原有）
router.get('/all', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, u.real_name, e.eq_name, e.model 
      FROM t_reservation r 
      LEFT JOIN t_user u ON r.user_id = u.user_id 
      LEFT JOIN t_equipment e ON r.eq_id = e.eq_id 
      ORDER BY r.submit_time DESC
    `);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: '获取所有预约记录失败', err: err.message });
  }
});

// 设备已预约时段查询（原有）
router.get('/reserved/:eqId', async (req, res) => {
  const { eqId } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT 
        start_time, 
        end_time,
        '已占用' as status_text  
      FROM t_reservation 
      WHERE eq_id = ? AND status != 'rejected'
    `, [eqId]);
    res.json(rows);
  } catch (err) {
    console.error('查询设备已预约时段失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 预约量趋势统计（近30天）（原有，用于可视化）
router.get('/trend', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT DATE_FORMAT(submit_time, '%Y-%m-%d') as date, COUNT(*) as count
      FROM t_reservation
      WHERE submit_time >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY date
      ORDER BY date
    `);
    res.json(rows);
  } catch (err) {
    console.error('预约趋势统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 预约状态分布趋势（近30天）（原有）
router.get('/statusTrend', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(submit_time, '%Y-%m-%d') as date,
        SUM(IF(status = 'pending', 1, 0)) as pending,
        SUM(IF(status = 'approved', 1, 0)) as approved,
        SUM(IF(status = 'rejected', 1, 0)) as rejected
      FROM t_reservation
      WHERE submit_time >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY date
      ORDER BY date
    `);
    res.json(rows);
  } catch (err) {
    console.error('预约状态趋势统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 用户预约统计（原有）
router.get('/myStats/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const [totalRows] = await pool.query('SELECT COUNT(*) as count FROM t_reservation WHERE user_id = ?', [userId]);
    const total = totalRows[0].count;
    const [successRows] = await pool.query('SELECT COUNT(*) as count FROM t_reservation WHERE user_id = ? AND status = ?', [userId, 'approved']);
    const success = successRows[0].count;
    const successRate = total > 0 ? Math.round((success / total) * 100) : 0;

    const [physicalRows] = await pool.query(`
      SELECT COUNT(*) as count 
      FROM t_reservation r 
      JOIN t_equipment e ON r.eq_id = e.eq_id 
      WHERE r.user_id = ? AND e.lab_location LIKE '%物理%'
    `, [userId]);
    const physical = physicalRows[0].count;
    
    const [electronicRows] = await pool.query(`
      SELECT COUNT(*) as count 
      FROM t_reservation r 
      JOIN t_equipment e ON r.eq_id = e.eq_id 
      WHERE r.user_id = ? AND e.lab_location LIKE '%电子%'
    `, [userId]);
    const electronic = electronicRows[0].count;

    const physicalRatio = total > 0 ? Math.round((physical / total) * 100) : 0;
    const electronicRatio = total > 0 ? Math.round((electronic / total) * 100) : 0;

    res.json({ successRate, physicalRatio, electronicRatio });
  } catch (err) {
    console.error('用户预约统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 新增：预约状态分布统计（用于可视化）
router.get('/status-distribution', async (req, res) => {
  try {
    const [pending] = await pool.query('SELECT COUNT(*) as count FROM t_reservation WHERE status = ?', ['pending']);
    const [approved] = await pool.query('SELECT COUNT(*) as count FROM t_reservation WHERE status = ?', ['approved']);
    const [rejected] = await pool.query('SELECT COUNT(*) as count FROM t_reservation WHERE status = ?', ['rejected']);
    res.json([
      { status: '待审核', count: pending[0].count },
      { status: '已通过', count: approved[0].count },
      { status: '已驳回', count: rejected[0].count }
    ]);
  } catch (err) {
    console.error('预约状态统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 新增：设备预约热度排行（用于可视化）
router.get('/device-hotness', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.eq_name, COUNT(r.reserve_id) as count 
      FROM t_reservation r 
      LEFT JOIN t_equipment e ON r.eq_id = e.eq_id 
      WHERE e.eq_name IS NOT NULL  -- 排除无效设备
      GROUP BY e.eq_name 
      ORDER BY count DESC
      LIMIT 10  -- 限制显示前10
    `);
    res.json(rows);
  } catch (err) {
    console.error('设备预约热度统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

module.exports = router;