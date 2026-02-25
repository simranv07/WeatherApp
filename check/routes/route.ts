import express from 'express';
import {
  createCity,
  getCityForecast
} from '../controllers/userController.ts';

const router = express.Router();

router.post('/cities', createCity);
router.get('/city/:name', getCityForecast);


export default router;