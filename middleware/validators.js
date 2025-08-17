import { body, param, validationResult, query } from 'express-validator';

export const hendleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, code:400, errors: errors.array() });
  next();
};

export const upsertItemValidator = [
  body('name').isString().trim().notEmpty(),
  body('categoryId').optional().toInt(),
  body('category_id').optional().toInt(),
  body().custom((val, { req }) => {
    if (req.body.category_id == null && req.body.categoryId == null) throw new Error('category_id required');
    if (req.body.category_id == null && req.body.categoryId != null) req.body.category_id = req.body.categoryId;
    return true;
  }),
  body('category_id').isInt({ min: 1 }),
  body('volumes').isArray({ min: 1 }),
  body('volumes.*.value').toInt().isInt({ min: 1 }),
  body('volumes.*.price').toFloat().isFloat({ gt: 0 })
];

export const itemIdValidator = [
  param('id').toInt().isInt({ min: 1 })
];

export const searchQueryValidator = [
  query('q').optional({ checkFalsy: true }).isString().trim().isLength({ min: 1 })
];
