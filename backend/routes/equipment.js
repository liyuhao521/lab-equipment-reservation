const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// 原有接口：获取设备列表（支持筛选和分页）
router.get('/', async (req, res) => {
  try {
    const { 
      eq_name, model, lab_location, 
      page, pageSize 
    } = req.query;

    let querySql = 'SELECT * FROM t_equipment WHERE 1=1';
    const queryParams = [];

    if (eq_name) {
      querySql += ' AND eq_name LIKE ?';
      queryParams.push(`%${eq_name}%`);
    }
    if (model) {
      querySql += ' AND model LIKE ?';
      queryParams.push(`%${model}%`);
    }
    if (lab_location) {
      querySql += ' AND lab_location LIKE ?';
      queryParams.push(`%${lab_location}%`);
    }

    let total = 0;
    if (page && pageSize) {
      const [countRes] = await pool.query(
        querySql.replace('SELECT *', 'SELECT COUNT(*) as total'),
        queryParams
      );
      total = countRes[0].total;

      const offset = (page - 1) * pageSize;
      querySql += ' LIMIT ? OFFSET ?';
      queryParams.push(Number(pageSize), Number(offset));
    }

    const [rows] = await pool.query(querySql, queryParams);

    if (page && pageSize) {
      res.status(200).json({
        list: rows,
        total
      });
    } else {
      res.status(200).json(rows);
    }
  } catch (err) {
    res.status(500).json({ message: '获取设备失败', err: err.message });
  }
});

// 原有接口：新增设备
router.post('/', async (req, res) => {
  const { eq_name, model, lab_location } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO t_equipment (eq_name, model, lab_location) VALUES (?, ?, ?)',
      [eq_name, model, lab_location]
    );
    res.status(201).json({ message: '设备新增成功', eqId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: '新增设备失败', err: err.message });
  }
});

// 原有接口：更新设备状态
router.put('/status/:eqId', async (req, res) => {
  const { eqId } = req.params;
  const { status, fault_remark } = req.body;
  try {
    await pool.query(
      'UPDATE t_equipment SET status = ?, fault_remark = ? WHERE eq_id = ?',
      [status, fault_remark, eqId]
    );
    res.status(200).json({ message: '设备状态更新成功' });
  } catch (err) {
    res.status(500).json({ message: '更新设备状态失败', err: err.message });
  }
});

// 原有接口：设备状态统计
router.get('/status', async (req, res) => {
  try {
    const [available] = await pool.query('SELECT COUNT(*) as count FROM t_equipment WHERE status = ?', ['available']);
    const [unavailable] = await pool.query('SELECT COUNT(*) as count FROM t_equipment WHERE status = ?', ['unavailable']);
    const [repairing] = await pool.query('SELECT COUNT(*) as count FROM t_equipment WHERE status = ?', ['repairing']);
    res.json([
      { status: '可用', count: available[0].count },
      { status: '不可用', count: unavailable[0].count },
      { status: '维修中', count: repairing[0].count }
    ]);
  } catch (err) {
    console.error('设备状态统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 原有接口：实验室设备分布统计
router.get('/byLab', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT lab_location, COUNT(*) as count 
      FROM t_equipment 
      GROUP BY lab_location
    `);
    res.json(rows);
  } catch (err) {
    console.error('实验室设备统计失败:', err);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

// 编辑设备接口
router.put('/:eqId', async (req, res) => {
  const { eqId } = req.params;
  const { eq_name, model, lab_location, fault_remark } = req.body;
  try {
    await pool.query(
      'UPDATE t_equipment SET eq_name = ?, model = ?, lab_location = ?, fault_remark = ? WHERE eq_id = ?',
      [eq_name, model, lab_location, fault_remark, eqId]
    );
    res.status(200).json({ message: '设备信息更新成功' });
  } catch (err) {
    res.status(500).json({ message: '更新设备信息失败', err: err.message });
  }
});

// 删除设备接口（核心修复：先删除关联预约记录，再删除设备）
router.delete('/:eqId', async (req, res) => {
  const { eqId } = req.params;
  const eqIdNum = Number(eqId); // 确保ID为数字类型

  // 若数据库预约表不是t_reservation，请修改为实际表名
  const reservationTable = 't_reservation'; 

  try {
    // 步骤1：先删除该设备关联的所有预约记录（解决外键约束问题）
    await pool.query(`DELETE FROM ${reservationTable} WHERE eq_id = ?`, [eqIdNum]);

    // 步骤2：再删除设备本身
    const [result] = await pool.query('DELETE FROM t_equipment WHERE eq_id = ?', [eqIdNum]);

    // 检查设备是否存在
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '设备不存在，删除失败' });
    }

    res.status(200).json({ message: '设备及关联预约记录删除成功' });
  } catch (err) {
    console.error('删除设备失败:', err); // 打印错误详情方便调试
    res.status(500).json({ message: '删除设备失败', err: err.message });
  }
});

module.exports = router;