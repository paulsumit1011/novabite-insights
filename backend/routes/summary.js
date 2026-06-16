const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    const totals = db.prepare(`
      SELECT
        ROUND(SUM(net_revenue_usd), 2) AS total_net_revenue,
        SUM(units_sold) AS total_units,
        ROUND(SUM(gross_profit_usd) * 100.0 / SUM(net_revenue_usd), 2) AS gross_profit_margin_pct
      FROM sales
    `).get();

    const topRegion = db.prepare(`
      SELECT region, ROUND(SUM(net_revenue_usd), 2) AS revenue
      FROM sales GROUP BY region ORDER BY revenue DESC LIMIT 1
    `).get();

    const topChannel = db.prepare(`
      SELECT channel, ROUND(SUM(net_revenue_usd), 2) AS revenue
      FROM sales GROUP BY channel ORDER BY revenue DESC LIMIT 1
    `).get();

    const topProduct = db.prepare(`
      SELECT product_name, ROUND(SUM(net_revenue_usd), 2) AS revenue
      FROM sales GROUP BY product_name ORDER BY revenue DESC LIMIT 1
    `).get();

    res.json({
      success: true,
      data: {
        total_net_revenue: totals.total_net_revenue,
        total_units: totals.total_units,
        gross_profit_margin_pct: totals.gross_profit_margin_pct,
        top_region: topRegion.region,
        top_channel: topChannel.channel,
        top_product: topProduct.product_name,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;