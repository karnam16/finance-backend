import { Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/db';
import { AuthRequest } from '../middleware/auth';

const recordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  notes: z.string().optional(),
});

export const createRecord = async (req: AuthRequest, res: Response) => {
  const parsed = recordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const { amount, type, category, date, notes } = parsed.data;
  const id = uuidv4();

  try {
    const result = await pool.query(
      'INSERT INTO financial_records (id, amount, type, category, date, notes, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [id, amount, type, category, date, notes || null, req.user!.id]
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

export const getRecords = async (req: AuthRequest, res: Response) => {
  const { type, category, from, to } = req.query;

  const conditions: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (type) { conditions.push(`type = $${idx++}`); values.push(type); }
  if (category) { conditions.push(`category ILIKE $${idx++}`); values.push(category); }
  if (from) { conditions.push(`date >= $${idx++}`); values.push(from); }
  if (to) { conditions.push(`date <= $${idx++}`); values.push(to); }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT * FROM financial_records ${where} ORDER BY date DESC`,
      values
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateRecord = async (req: AuthRequest, res: Response) => {
  const parsed = recordSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const fields = Object.entries(parsed.data);
  if (fields.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  const setClauses = fields.map(([key], i) => `${key} = $${i + 1}`).join(', ');
  const values = fields.map(([, val]) => val);
  values.push(req.params.id);

  try {
    const result = await pool.query(
      `UPDATE financial_records SET ${setClauses} WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      'DELETE FROM financial_records WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }
    res.json({ message: 'Record deleted' });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};
