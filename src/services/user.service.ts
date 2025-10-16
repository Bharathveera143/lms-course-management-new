import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/user.Model";
import { RegisterUserDTO } from "../dtos/userdto";

export class UserService {
    static async register(data: RegisterUserDTO, role: "admin" | "instructor" | "student") {
        const { name, email, password } = data;
        const normalizedEmail = email.trim().toLowerCase();

        const existing = await UserModel.findOne({ email: normalizedEmail });
        if (existing) throw new Error("Email Already Registered");

        const saltRounds = parseInt(process.env.SALT_ROUNDS || "10");
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const user = await UserModel.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role
        });

        const { password: _, ...userWithoutPassword } = user.toObject();
        return userWithoutPassword;
    }

    static async login(email: string, password: string, role?: string) {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await UserModel.findOne({ email: normalizedEmail });
        if (!user) throw new Error("User not found");

        if (role && user.role !== role) throw new Error("Invalid role");

        const isMatch = await bcrypt.compare(password, user.password as string);
        if (!isMatch) throw new Error("Invalid Password");

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET as string,
            { expiresIn: "1h" }
        );

        const { password: _, ...userWithoutPassword } = user.toObject();
        return { token, user: userWithoutPassword };
    }

    static async getAllStudents() {
        return await UserModel.find({ role: "student" }).populate("enrolledCourses.course", "title");
    }

    static async deleteUser(id: string) {
        return await UserModel.findByIdAndDelete(id);
    }
}
