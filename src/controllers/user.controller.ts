import { Request, Response } from "express";
import { UserService } from "../services/user.service";

export class UserController {

    static async getAllStudents(req: Request, res: Response) {
        try {
            const users = await UserService.getAllStudents(); // <-- existing method
            res.json(users);
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    static async register(req: Request, res: Response) {
        try {
            const { role } = req.body;
            const user = await UserService.register(req.body, role);
            res.status(201).json(user);
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    }

    static async login(req: Request, res: Response) {
        try {
            const { email, password, role } = req.body;
            const result = await UserService.login(email, password, role);
            res.json(result);
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    }

    static async deleteUser(req: Request, res: Response) {
        try {
            await UserService.deleteUser(req.params.id);
            res.json({ message: "User deleted" });
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    }
}
