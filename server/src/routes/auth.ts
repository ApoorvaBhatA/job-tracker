import { Router } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { User } from "../models/User.js";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/auth.js"

const router = Router();

const registerSchema = z.object({
    name: z.string().min(1),
    email: z.string().trim().toLowerCase().pipe(z.email()),
    password: z.string().min(8),
})

router.post("/register", async (req, res) => {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            error: "Invalid name, email or password"
        })
    }

    const { name, email, password } = result.data;

    const existingUser = await User.findOne({ email })
    if (existingUser) {
        return res.status(409).json({
            error: 'user already exists'
        })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await User.create({ name, email, passwordHash });

    res.status(201).json({
        id: user._id,
        name: user.name,
        email: user.email
    })
});


const loginSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email()),
    password: z.string().min(1),
})

router.post('/login', async (req, res) => {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            error: "Invalid email or password"
        })
    }

    const { email, password } = result.data;

    const user = await User.findOne({ email });
    const passwordCorrect = user === null
        ? false
        : await bcrypt.compare(password, user.passwordHash)

    if (!user || !passwordCorrect) {
        return res.status(401).json({ error: "Invalid email or password" });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not defined");
    }
    const token = jwt.sign(
        {
            email: user.email,
            id: user._id
        },
        jwtSecret,
        { expiresIn: "1h" }
    );

    return res.status(200).json({
        email: user.email, id: user._id, token
    })
})

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(res.locals.userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ id: user._id, name: user.name, email: user.email });
});

export default router;