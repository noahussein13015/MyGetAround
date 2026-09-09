import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';

export const requireAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Non authentifié.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user || user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Accès refusé. Droits d\'administrateur requis.' });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la vérification des permissions.' });
  }
};