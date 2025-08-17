import express from 'express';
const router = express.Router();
import { getCategory, addCategory} from '../controllers/categoryController.js';

router.post('/', addCategory);
router.get('/:id', getCategory);
export default router;