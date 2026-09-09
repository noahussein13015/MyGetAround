import {Router} from "express";
import { Request, Response } from "express";
import auth_routes from "./auth";
import cars_routes from "./cars";

const router = Router();

router.get("/", (req: Request, res: Response) => {
    res.json({message: "API is running"});
});

router.use('/auth', auth_routes);

router.use('/cars', cars_routes);

export default router;