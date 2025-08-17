// controllers/category.controller.js
import db from '../config/db.js';

// POST /category 
/**
 * POST /api/category
 * Create a new category.
 * (The final URL depends on how you mount the router, e.g. app.use('/api', routes))
 */  
export const addCategory = (req, res, next) => {
  try {
    // Accept the name under several common keys to be flexible with clients
    const raw = req.body?.name ?? req.body?.category_name ?? req.body?.categoryName;

    // Normalize to a trimmed string
    const name = String(raw || "").trim();

    if (!name) {
      return res.status(400).json({ success: false, code: 400, error: "invalid_body" });
    }
    // Insert the new category and grab the new id
    const dup = db.prepare(
      "SELECT id FROM categories WHERE name = ? COLLATE NOCASE"
    ).get(name);
    if (dup) {
      return res.status(409).json({ success: false, code: 409, error: "category_name_unique" });
    }

    const id = db.prepare("INSERT INTO categories(name) VALUES (?)")
                 .run(name).lastInsertRowid;

    return res.status(200).json({ success: true, code: 200, data: { id, name } });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ success: false, code: 409, error: "category_name_unique" });
    }
    next(err);
  }
};

// GET /api/category/:id 
export const getCategory = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ success:false, code:400, error:'bad_id' });
    }

    const category = db.prepare(`SELECT id, name FROM categories WHERE id = ?`).get(id);
    if (!category) {
      return res.status(404).json({ success:false, code:404, error:`Category ${id} not found` });
    }
    
    // Read the category record
    const items = db.prepare(`
      SELECT id, name
      FROM items
      WHERE category_id = ?
      ORDER BY name
    `).all(id);

    return res.status(200).json({
      success: true,
      code: 200,
      data: { category: { id: category.id, name: category.name, items } }
    });
  } catch (error) {
    next(error);
  }
};