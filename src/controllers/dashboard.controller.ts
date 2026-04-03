import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const getSummary = async (_req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) AS net_balance
      FROM financial_records
    `);
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

export const getCategoryTotals = async (_req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT category, type,
        SUM(amount) AS total
      FROM financial_records
      GROUP BY category, type
      ORDER BY total DESC
    `);
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

export const getMonthlyTrends = async (_req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(date, 'YYYY-MM') AS month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
      FROM financial_records
      GROUP BY month
      ORDER BY month DESC
      LIMIT 12
    `);
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

export const getRecentActivity = async (_req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT * FROM financial_records
      ORDER BY created_at DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};
