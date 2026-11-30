import { Router } from 'express';
import healthRoutes from './healthRoutes';

/** Toutes les routes de l'API, montées sous `/api` dans `app.ts`. */
const router = Router();

router.use('/health', healthRoutes);

export default router;
