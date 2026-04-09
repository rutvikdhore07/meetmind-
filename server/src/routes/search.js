import { Router } from 'express';
import { globalSearch } from '../controllers/searchController.js';
const r = Router(); r.get('/', globalSearch); export default r;
