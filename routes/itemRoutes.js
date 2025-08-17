import express from 'express';
import requireApiKey from '../middleware/requireApiKey.js';
import {searchQueryValidator,itemIdValidator,upsertItemValidator,hendleValidation} from '../middleware/validators.js';
import {deleteItem,getItem,getItemById, updateItem,searchItems,createItem} from '../controllers/itemController.js';

const router = express.Router();

router.get('/', searchQueryValidator, hendleValidation, (req, res, next) => {
  if (req.query.q) return searchItems(req, res, next);
  return getItem(req, res, next);
});

router.get('/search', searchQueryValidator, hendleValidation, searchItems);

router.get('/:id', itemIdValidator, hendleValidation, getItemById);

router.post('/', requireApiKey, upsertItemValidator, hendleValidation, createItem);

router.put('/:id', requireApiKey, itemIdValidator, upsertItemValidator, hendleValidation, updateItem);

router.delete('/:id', requireApiKey, itemIdValidator, hendleValidation, deleteItem);

export default router;
