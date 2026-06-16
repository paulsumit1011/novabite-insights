const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT
        month,
        ROUND(SUM(net_revenue_usd), 2) AS net_revenue
      FROM sales
      GROUP BY month
      ORDER BY month ASC
    `).all();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;