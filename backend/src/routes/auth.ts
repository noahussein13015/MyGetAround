import { Router, Request, Response } from "express";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { JWT_SECRET } from "../config/env";

const router = Router();

router.post('/register', async (req: Request, res: Response): Promise<void> => {
    try {
        const {email, password} = req.body;
        if (!email && !password) {
            res.status(400).json({error: "Email et mot de passe manquants."});
            return;
        } else if (!password) {
            res.status(400).json({error: "Veuillez fournir un mot de passe."});
            return;
        } else if (!email) {
            res.status(400).json({error: "Veuillez fournir un email."});
            return;
        }

        const existing_user = await prisma.user.findUnique({where: {email}});
        if (existing_user) {
            res.status(409).json({error: "Cet email est déjà utilisé."});
            return;
        }

        const hashed_password = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashed_password
            },
            select: {id: true, email: true, createdAt: true}
        });
        res.status(201).json({message: 'Compte crée avec succès !'});
    } catch (error) {
        res.status(500).json({error: "Erreur lors de l'inscription"});
    }
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email && !password) {
            res.status(400).json({error: "Email et mot de passe manquants."});
            return;
        } else if (!password) {
            res.status(400).json({error: "Veuillez fournir un mot de passe."});
            return;
        } else if (!email) {
            res.status(400).json({error: "Veuillez fournir un email."});
            return;
        }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'email invalide.' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Mot de passe incorrect.' });
      return;
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(200).json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur de connexion.' });
  }
});

export default router;