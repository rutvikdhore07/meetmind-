import { Router } from 'express';
import { list, getOne, create, update, remove, getStats } from '../controllers/meetingsController.js';
const r = Router();
r.get('/stats', getStats);
r.get('/', list); r.get('/:id', getOne); r.post('/', create); r.patch('/:id', update); r.delete('/:id', remove);
export default r;
