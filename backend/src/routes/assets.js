const express = require('express');
const { body, query, validationResult } = require('express-validator');
const db = require('../config/database');
const { success, error, badRequest } = require('../utils/response');
const { generateAssetNo } = require('../utils/assetNo');
const moment = require('moment');
const XLSX = require('xlsx');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return badRequest(res, errors.array()[0].msg);
  }
  next();
};

const logOperation = (operationType, assetId, assetNo, oldData, newData) => {
  db.run(
    `INSERT INTO operation_logs (operation_type, asset_id, asset_no, old_data, new_data) VALUES (?, ?, ?, ?, ?)`,
    [operationType, assetId, assetNo, oldData ? JSON.stringify(oldData) : null, newData ? JSON.stringify(newData) : null]
  );
};

// 获取资产列表
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
  query('keyword').optional().trim(),
  query('category').optional().trim(),
  query('status').optional().trim(),
  query('sortField').optional().trim(),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('排序方式必须是asc或desc'),
  validate
], (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 10;
  const offset = (page - 1) * pageSize;
  const { keyword, category, status, sortField = 'created_at', sortOrder = 'desc' } = req.query;

  let whereClause = 'WHERE is_deleted = 0';
  const params = [];

  if (keyword) {
    whereClause += ' AND (name LIKE ? OR asset_no LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (category) {
    whereClause += ' AND category = ?';
    params.push(category);
  }

  if (status) {
    whereClause += ' AND status = ?';
    params.push(status);
  }

  const allowedSortFields = ['asset_no', 'name', 'category', 'brand', 'purchase_date', 'purchase_price', 'status', 'created_at'];
  const actualSortField = allowedSortFields.includes(sortField) ? sortField : 'created_at';

  const countSql = `SELECT COUNT(*) as total FROM assets ${whereClause}`;
  const dataSql = `SELECT * FROM assets ${whereClause} ORDER BY ${actualSortField} ${sortOrder === 'asc' ? 'ASC' : 'DESC'} LIMIT ? OFFSET ?`;

  db.get(countSql, params, (err, countRow) => {
    if (err) {
      return error(res, '查询失败');
    }

    db.all(dataSql, [...params, pageSize, offset], (err, rows) => {
      if (err) {
        return error(res, '查询失败');
      }

      success(res, {
        list: rows,
        pagination: {
          page,
          pageSize,
          total: countRow.total,
          totalPages: Math.ceil(countRow.total / pageSize)
        }
      });
    });
  });
});

// 导出Excel - 必须在 /:id 之前定义
router.get('/export/excel', (req, res) => {
  console.log('收到导出请求:', req.query);
  const { keyword, category, status } = req.query;

  let whereClause = 'WHERE is_deleted = 0';
  const params = [];

  if (keyword) {
    whereClause += ' AND (name LIKE ? OR asset_no LIKE ?)';
    params.push('%' + keyword + '%', '%' + keyword + '%');
  }

  if (category) {
    whereClause += ' AND category = ?';
    params.push(category);
  }

  if (status) {
    whereClause += ' AND status = ?';
    params.push(status);
  }

  const sql = 'SELECT * FROM assets ' + whereClause + ' ORDER BY created_at DESC';

  db.all(sql, params, (err, rows) => {
    if (err) {
      return error(res, '导出失败');
    }

    const statusMap = {
      'idle': '闲置',
      'in_use': '在用',
      'repair': '维修',
      'scrapped': '报废'
    };

    const data = rows.map(row => ({
      '资产编号': row.asset_no,
      '资产名称': row.name,
      '类别': row.category,
      '品牌': row.brand,
      '型号': row.model,
      '购入日期': row.purchase_date,
      '购入价格': row.purchase_price,
      '存放位置': row.location,
      '状态': statusMap[row.status] || row.status,
      '备注': row.remark
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '资产列表');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    console.log('导出成功，数据条数:', data.length, '文件大小:', buffer.length);

    // 设置响应头，确保浏览器正确处理下载
    res.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.set('Content-Disposition', 'attachment; filename="assets.xlsx"');
    res.set('Content-Length', buffer.length);

    res.send(buffer);
  });
});

// 获取资产详情 - 必须在 /export/excel 之后
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM assets WHERE id = ? AND is_deleted = 0', [id], (err, row) => {
    if (err) {
      return error(res, '查询失败');
    }
    if (!row) {
      return error(res, '资产不存在', 404, 404);
    }
    success(res, row);
  });
});

// 创建资产
router.post('/', [
  body('name').notEmpty().withMessage('资产名称不能为空').trim(),
  body('category').notEmpty().withMessage('资产类别不能为空').isIn(['电子设备', '办公家具', '其他']).withMessage('无效的资产类别'),
  body('purchase_date').notEmpty().withMessage('购入日期不能为空').custom(value => {
    if (!moment(value, 'YYYY-MM-DD', true).isValid()) {
      throw new Error('购入日期格式不正确');
    }
    if (moment(value).isAfter(moment(), 'day')) {
      throw new Error('购入日期不能晚于今天');
    }
    return true;
  }),
  body('purchase_price').notEmpty().withMessage('购入价格不能为空').isFloat({ min: 0 }).withMessage('购入价格必须为正数'),
  body('status').optional().isIn(['idle', 'in_use', 'repair', 'scrapped']).withMessage('无效的状态'),
  validate
], async (req, res) => {
  try {
    const assetNo = await generateAssetNo();
    const { name, category, brand, model, purchase_date, purchase_price, location, status = 'idle', remark } = req.body;

    db.run(
      `INSERT INTO assets (asset_no, name, category, brand, model, purchase_date, purchase_price, location, status, remark) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [assetNo, name, category, brand || '', model || '', purchase_date, purchase_price, location || '', status, remark || ''],
      function(err) {
        if (err) {
          return error(res, '创建资产失败');
        }
        
        const newAsset = { id: this.lastID, asset_no: assetNo, name, category, brand, model, purchase_date, purchase_price, location, status, remark };
        logOperation('CREATE', this.lastID, assetNo, null, newAsset);
        success(res, newAsset, '创建成功');
      }
    );
  } catch (err) {
    error(res, '创建资产失败');
  }
});

// 更新资产
router.put('/:id', [
  body('name').notEmpty().withMessage('资产名称不能为空').trim(),
  body('category').notEmpty().withMessage('资产类别不能为空').isIn(['电子设备', '办公家具', '其他']).withMessage('无效的资产类别'),
  body('purchase_date').notEmpty().withMessage('购入日期不能为空').custom(value => {
    if (!moment(value, 'YYYY-MM-DD', true).isValid()) {
      throw new Error('购入日期格式不正确');
    }
    if (moment(value).isAfter(moment(), 'day')) {
      throw new Error('购入日期不能晚于今天');
    }
    return true;
  }),
  body('purchase_price').notEmpty().withMessage('购入价格不能为空').isFloat({ min: 0 }).withMessage('购入价格必须为正数'),
  body('status').optional().isIn(['idle', 'in_use', 'repair', 'scrapped']).withMessage('无效的状态'),
  validate
], (req, res) => {
  const { id } = req.params;
  const { name, category, brand, model, purchase_date, purchase_price, location, status, remark } = req.body;

  db.get('SELECT * FROM assets WHERE id = ? AND is_deleted = 0', [id], (err, oldAsset) => {
    if (err) {
      return error(res, '查询失败');
    }
    if (!oldAsset) {
      return error(res, '资产不存在', 404, 404);
    }

    db.run(
      `UPDATE assets SET name = ?, category = ?, brand = ?, model = ?, purchase_date = ?, 
       purchase_price = ?, location = ?, status = ?, remark = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [name, category, brand || '', model || '', purchase_date, purchase_price, location || '', status, remark || '', id],
      function(err) {
        if (err) {
          return error(res, '更新资产失败');
        }
        
        const newAsset = { ...oldAsset, name, category, brand, model, purchase_date, purchase_price, location, status, remark };
        logOperation('UPDATE', id, oldAsset.asset_no, oldAsset, newAsset);
        success(res, newAsset, '更新成功');
      }
    );
  });
});

// 删除资产（软删除）
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM assets WHERE id = ? AND is_deleted = 0', [id], (err, oldAsset) => {
    if (err) {
      return error(res, '查询失败');
    }
    if (!oldAsset) {
      return error(res, '资产不存在', 404, 404);
    }

    db.run(
      'UPDATE assets SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id],
      function(err) {
        if (err) {
          return error(res, '删除资产失败');
        }
        
        logOperation('DELETE', id, oldAsset.asset_no, oldAsset, null);
        success(res, null, '删除成功');
      }
    );
  });
});

// 获取统计信息
router.get('/stats/overview', (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as total, SUM(purchase_price) as totalValue FROM assets WHERE is_deleted = 0', (err, row) => {
    if (err) return error(res, '查询失败');
    stats.total = row.total;
    stats.totalValue = row.totalValue || 0;

    db.all('SELECT status, COUNT(*) as count FROM assets WHERE is_deleted = 0 GROUP BY status', (err, statusRows) => {
      if (err) return error(res, '查询失败');
      stats.statusCount = {};
      statusRows.forEach(r => {
        stats.statusCount[r.status] = r.count;
      });

      db.all('SELECT category, COUNT(*) as count FROM assets WHERE is_deleted = 0 GROUP BY category', (err, categoryRows) => {
        if (err) return error(res, '查询失败');
        stats.categoryDistribution = categoryRows;

        const last12Months = [];
        for (let i = 11; i >= 0; i--) {
          const month = moment().subtract(i, 'months').format('YYYY-MM');
          last12Months.push(month);
        }

        const placeholders = last12Months.map(() => '?').join(',');
        db.all(
          `SELECT strftime('%Y-%m', purchase_date) as month, COUNT(*) as count 
           FROM assets 
           WHERE is_deleted = 0 AND strftime('%Y-%m', purchase_date) IN (${placeholders})
           GROUP BY strftime('%Y-%m', purchase_date)`,
          last12Months,
          (err, trendRows) => {
            if (err) return error(res, '查询失败');
            
            const trendMap = {};
            trendRows.forEach(r => {
              trendMap[r.month] = r.count;
            });

            stats.monthlyTrend = last12Months.map(month => ({
              month,
              count: trendMap[month] || 0
            }));

            success(res, stats);
          }
        );
      });
    });
  });
});

// 获取类别列表
router.get('/meta/categories', (req, res) => {
  success(res, ['电子设备', '办公家具', '其他']);
});

// 获取状态列表
router.get('/meta/statuses', (req, res) => {
  success(res, [
    { value: 'idle', label: '闲置' },
    { value: 'in_use', label: '在用' },
    { value: 'repair', label: '维修' },
    { value: 'scrapped', label: '报废' }
  ]);
});

module.exports = router;
