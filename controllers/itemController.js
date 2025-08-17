import db from "../config/db.js";

function getItemWithVolumes(id) {
  const item = db.prepare(`
    SELECT i.id, i.name, i.category_id AS categoryId, c.name AS categoryName
    FROM items i
    JOIN categories c ON c.id = i.category_id
    WHERE i.id = ?
  `).get(id);

  if (!item) return null;

  const volumes = db.prepare(`
    SELECT value, price
    FROM items_volumes
    WHERE item_id = ?
    ORDER BY price
  `).all(id);

  return { ...item, volumes };
}

// GET /api/items
export const getItem = (req, res, next) => {
  try {
    const ids = db.prepare(`SELECT id FROM items ORDER BY name`).all().map(r => r.id);
    const items = ids.map(id => getItemWithVolumes(id));
    return res.status(200).json({ success:true, code:200, data:{ items }});
  } catch (error) {
    next(error);
  }
};

// GET /api/items/:id
export const getItemById = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ success:false, code:400, error:'bad_id' });
    }
    const item = getItemWithVolumes(id);
    if (!item) {
      return res.status(404).json({ success:false, code:404, error:`Item ${id} not found` });
    }
    return res.status(200).json({ success:true, code:200, data:item });
  } catch (error) {
    next(error);
  }
};


// PUT /api/items/:id
export const updateItem = (req, res, next) => {
  try {
    const id = Number(req.params.id);                 
    const { name, category_id, volumes } = req.body;

    const tx = db.transaction(() => {
      const exists = db.prepare('SELECT 1 FROM items WHERE id=?').get(id);
      if (!exists) throw new Error('NOT_FOUND_ITEM');

      const cat = db.prepare('SELECT 1 FROM categories WHERE id=?').get(category_id);
      if (!cat) throw new Error('NOT_FOUND_CATEGORY');

      db.prepare('UPDATE items SET name=?, category_id=? WHERE id=?').run(name, category_id, id);
      db.prepare('DELETE FROM items_volumes WHERE item_id=?').run(id);

      const addVol = db.prepare('INSERT INTO items_volumes(item_id, value, price) VALUES (?,?,?)');
      volumes.forEach(v => addVol.run(id, v.value, v.price));
    });

    tx();
    const data = getItemWithVolumes(id);
    return res.status(200).json({ success:true, code:200, data });
  } catch (error) {
    if (error.message === 'NOT_FOUND_ITEM')     return res.status(404).json({ success:false, code:404, error:'Item not found' });
    if (error.message === 'NOT_FOUND_CATEGORY') return res.status(404).json({ success:false, code:404, error:'Category not found' });
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || error.code === 'SQLITE_CONSTRAINT_CHECK') {
      return res.status(409).json({ success:false, code:409, error:error.message });
    }
    next(error);
  }
};


// // DELETE /api/items/:id
export const deleteItem = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const exists = db.prepare('SELECT 1 FROM items WHERE id=?').get(id);
    if (!exists) {
      return res.status(404).json({ success:false, code:404, error:`Item ${id} not found` });
    }
    const del = db.prepare('DELETE FROM items WHERE id=?').run(id);
    return res.status(200).json({ success:true, code:200, msg:'Item deleted', deleted: del.changes });
  } catch (error) {
    next(error);
  }
};

export const createItem = (req, res, next) => {
  try {
    const name = (req.body.name || '').trim();
    const category_id =
      req.body.category_id ?? req.body.categoryId ?? req.body.category_Id;
    const volumes = req.body.volumes;

    if (!name || !Number.isInteger(category_id) || !Array.isArray(volumes) || volumes.length === 0) {
      return res.status(400).json({ success:false, code:400, error:'invalid_body' });
    }

    const tx = db.transaction(() => {
      const dup = db.prepare(`SELECT id FROM items WHERE name = ? COLLATE NOCASE`).get(name);
      if (dup) throw new Error('DUPLICATE_NAME');

      const cat = db.prepare('SELECT 1 FROM categories WHERE id=?').get(category_id);
      if (!cat) throw new Error('NOT_FOUND_CATEGORY');

      const itemId = db.prepare('INSERT INTO items(name, category_id) VALUES (?,?)')
                      .run(name, category_id).lastInsertRowid;

      const addVol = db.prepare('INSERT INTO items_volumes(item_id, value, price) VALUES (?,?,?)');
      volumes.forEach(v => {
        if (!Number.isInteger(v.value) || v.value <= 0 || !(Number(v.price) > 0)) {
          throw new Error('BAD_VOLUME');
        }
        addVol.run(itemId, v.value, v.price); 
      });

      return itemId;
    });

    const newId = tx();
    const data = getItemWithVolumes(newId);

    return res.status(201).json({ success:true, code:201, data });

  } catch (error) {
    if (error.message === 'DUPLICATE_NAME')
      return res.status(409).json({ success:false, code:409, error:'item_name_unique', details:'Item name must be unique' });
    if (error.message === 'NOT_FOUND_CATEGORY')
      return res.status(404).json({ success:false, code:404, error:'Category not found' });
    if (error.message === 'BAD_VOLUME')
      return res.status(400).json({ success:false, code:400, error:'Invalid volume {value,price}' });

    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || error.code === 'SQLITE_CONSTRAINT_CHECK') {
      const msg = (error.message || '').includes('uniq_price_per_item')
        ? 'volume_price_unique_per_item'
        : 'constraint_violation';
      return res.status(409).json({ success:false, code:409, error: msg });
    }
    next(error);
  }
};


// GET /api/items/search?q=...  
export const searchItems = (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();

    if (!q) {
      const ids = db.prepare(`SELECT id FROM items ORDER BY name`).all().map(r => r.id);
      const items = ids.map(id => getItemWithVolumes(id));
      return res.status(200).json({ success:true, code:200, data:{ items }});
    }

    const like = `%${q}%`;

    const ids = db.prepare(`
      SELECT DISTINCT i.id
      FROM items i
      JOIN categories c ON c.id = i.category_id
      WHERE i.name LIKE ? COLLATE NOCASE
         OR c.name LIKE ? COLLATE NOCASE
      ORDER BY i.name
    `).all(like, like).map(r => r.id);

    const items = ids.map(id => getItemWithVolumes(id));
    return res.status(200).json({ success:true, code:200, data:{ items }});
  } catch (error) {
    next(error);
  }
};
