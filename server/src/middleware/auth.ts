import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";


const getTokenFrom = (request: Request) => {
    const authorization = request.get('authorization')
    if (authorization && authorization.startsWith('Bearer ')) {
        return authorization.replace('Bearer ', '')
    }
    return null
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = getTokenFrom(req);
    if (!token) {
        return res.status(401).json({ error: "Token missing" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }
    
    try {
        const decoded = jwt.verify(token, secret);
        if (typeof decoded === "string" || !decoded.id) {
            return res.status(401).json({ error: "Token invalid" });
        }
        res.locals.userId = decoded.id;
    } catch {
        return res.status(401).json({ error: "Token invalid or expired" });
    }

    next(); // without this, a valid token hangs
}