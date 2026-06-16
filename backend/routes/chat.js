const express = require('express');
const router = express.Router();
const db = require('../db');
const OpenAI = require('openai');

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function getDataContext() {
  const summary = db.prepare(`
    SELECT
      ROUND(SUM(net_revenue_usd), 2) AS total_net_revenue,
      SUM(units_sold) AS total_units,
      ROUND(SUM(gross_profit_usd) * 100.0 / SUM(net_revenue_usd), 2) AS gross_profit_margin_pct
    FROM sales
  `).get();

  const byRegion = db.prepare(`
    SELECT region, ROUND(SUM(net_revenue_usd), 2) AS revenue
    FROM sales GROUP BY region ORDER BY revenue DESC
  `).all();

  const byChannel = db.prepare(`
    SELECT channel, ROUND(SUM(net_revenue_usd), 2) AS revenue
    FROM sales GROUP BY channel ORDER BY revenue DESC
  `).all();

  const byCategory = db.prepare(`
    SELECT category,
      ROUND(SUM(net_revenue_usd), 2) AS revenue,
      ROUND(SUM(gross_profit_usd) * 100.0 / SUM(net_revenue_usd), 2) AS gp_margin_pct
    FROM sales GROUP BY category ORDER BY revenue DESC
  `).all();

  const byProduct = db.prepare(`
    SELECT product_name, region, ROUND(SUM(net_revenue_usd), 2) AS revenue
    FROM sales GROUP BY product_name, region ORDER BY revenue DESC LIMIT 20
  `).all();

  const byRep = db.prepare(`
    SELECT sales_rep, SUM(units_sold) AS total_units, ROUND(SUM(net_revenue_usd), 2) AS revenue
    FROM sales GROUP BY sales_rep ORDER BY total_units DESC LIMIT 10
  `).all();

  const byQuarterRegion = db.prepare(`
    SELECT quarter, region, ROUND(SUM(net_revenue_usd), 2) AS revenue
    FROM sales GROUP BY quarter, region ORDER BY quarter, revenue DESC
  `).all();

  const byRepYear = db.prepare(`
    SELECT sales_rep, strftime('%Y', date) AS year, SUM(units_sold) AS total_units
    FROM sales GROUP BY sales_rep, year ORDER BY year, total_units DESC
  `).all();

  return `
## NovaBite Consumer Goods — Sales Data Summary

### Overall KPIs
- Total Net Revenue: $${summary.total_net_revenue}
- Total Units Sold: ${summary.total_units}
- Gross Profit Margin: ${summary.gross_profit_margin_pct}%

### Net Revenue by Region
${byRegion.map(r => `- ${r.region}: $${r.revenue}`).join('\n')}

### Net Revenue by Channel
${byChannel.map(r => `- ${r.channel}: $${r.revenue}`).join('\n')}

### Net Revenue & GP Margin by Category
${byCategory.map(r => `- ${r.category}: $${r.revenue} (GP Margin: ${r.gp_margin_pct}%)`).join('\n')}

### Top 20 Product-Region Combinations by Revenue
${byProduct.map(r => `- ${r.product_name} in ${r.region}: $${r.revenue}`).join('\n')}

### Top Sales Reps by Units Sold
${byRep.map(r => `- ${r.sales_rep}: ${r.total_units} units ($${r.revenue})`).join('\n')}

### Net Revenue by Quarter and Region
${byQuarterRegion.map(r => `- ${r.quarter} | ${r.region}: $${r.revenue}`).join('\n')}

### Sales Rep Performance by Year
${byRepYear.map(r => `- ${r.sales_rep} (${r.year}): ${r.total_units} units`).join('\n')}
  `.trim();
}

router.post('/', async (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== 'string') {
    return res.status(400).json({ success: false, error: 'question is required' });
  }

  try {
    const context = getDataContext();

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 1024,
      messages: [
        {
          role: 'system',
          content: `You are a business intelligence assistant for NovaBite Consumer Goods.
Answer the sales manager's question accurately using ONLY the data provided.
Be concise and specific. If the answer is a number, state it clearly.`
        },
        {
          role: 'user',
          content: `Here is the sales data:\n\n${context}\n\n---\n\nManager's question: ${question}`
        }
      ]
    });

    const answer = completion.choices[0].message.content;
    res.json({ success: true, answer });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;