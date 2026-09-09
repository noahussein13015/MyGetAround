import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { authenticateToken } from '../middlewares/auth_middleware';
import { requireAdmin } from '../middlewares/admin_middleware';

const router = Router();

// Route POST pour créer une voiture (réservée aux admins)
router.post('/create', authenticateToken, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { brand, model, immat, fuelType, depositAmount, status } = req.body;

    // Validation des champs obligatoires
    if (!brand || !model || !immat || !fuelType || depositAmount === undefined) {
      res.status(400).json({ error: 'Tous les champs obligatoires doivent être renseignés.' });
      return;
    }

    // Création de la voiture dans la base de données
    const newCar = await prisma.car.create({
      data: {
        brand,
        model,
        immat,
        fuelType,
        depositAmount: Number(depositAmount),
        // Si status est fourni (ex: "MAINTENANCE"), on l'utilise, sinon Prisma met "AVAILABLE" par défaut
        ...(status && { status }),
      },
    });

    res.status(201).json({
      message: 'Véhicule créé avec succès.',
      car: newCar,
    });

  } catch (error: any) {
    // Gestion de l'erreur si l'immatriculation existe déjà (@unique dans le schema)
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'Cette immatriculation existe déjà.' });
      return;
    }

    res.status(500).json({ error: 'Erreur lors de la création du véhicule.' });
  }
});

export default router;