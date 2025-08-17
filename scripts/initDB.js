import db from '../config/db.js';

db.exec(`
CREATE TABLE IF NOT EXISTS categories(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS items(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,                
  category_id INTEGER NOT NULL,
  FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS items_volumes(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  value INTEGER NOT NULL CHECK(value > 0),                 
  price NUMERIC NOT NULL CHECK(price > 0),                    
  FOREIGN KEY(item_id) REFERENCES items(id) ON DELETE CASCADE,
  CONSTRAINT uniq_price_per_item UNIQUE(item_id, price) 
);
`);

const have = db.prepare('SELECT COUNT(*) c FROM categories').get().c;
if (!have) {
  const addCat = db.prepare('INSERT INTO categories(name) VALUES (?)');
  const addItem = db.prepare('INSERT INTO items(name, category_id) VALUES (?, ?)');
  const addVol  = db.prepare('INSERT INTO items_volumes(item_id, value, price) VALUES (?,?,?)');

  const memb = addCat.run('Memberships').lastInsertRowid;
  const packs = addCat.run('Class Packs').lastInsertRowid;

  const ids = [];
  ids.push(addItem.run('Gold Membership', memb).lastInsertRowid);
  ids.push(addItem.run('Silver Membership', memb).lastInsertRowid);
  ids.push(addItem.run('Bronze Membership', memb).lastInsertRowid);
  ids.push(addItem.run('Student Membership', memb).lastInsertRowid);
  ids.push(addItem.run('Family Membership', memb).lastInsertRowid);
  ids.push(addItem.run('Yoga Pack 10', packs).lastInsertRowid);
  ids.push(addItem.run('Yoga Pack 20', packs).lastInsertRowid);
  ids.push(addItem.run('Pilates Pack 5', packs).lastInsertRowid);
  ids.push(addItem.run('Gym Drop-in', packs).lastInsertRowid);
  ids.push(addItem.run('Swimming Pack 12', packs).lastInsertRowid);

  addVol.run(ids[0],12,399); 
  addVol.run(ids[0],6,229);
  addVol.run(ids[1],12,329); 
  addVol.run(ids[1],3,109);
  addVol.run(ids[2],6,169);  
  addVol.run(ids[2],1,39);
  addVol.run(ids[3],12,249); 
  addVol.run(ids[3],6,139);
  addVol.run(ids[4],12,549);
  addVol.run(ids[5],10,129);
  addVol.run(ids[6],20,229);
  addVol.run(ids[7],5,79);   
  addVol.run(ids[7],10,139);
  addVol.run(ids[8],1,15);
  addVol.run(ids[9],12,99);
  console.log('Seeded');
}
console.log('Schema ready');
process.exit(0);
