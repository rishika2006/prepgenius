import { Request, Response, NextFunction } from "express";
import { getSessionUser } from "../lib/sessions.js";

export interface AuthRequest extends Request {
  userEmail?: string;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = auth.slice(7);
  const userEmail = getSessionUser(token);
  if (!userEmail) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userEmail = userEmail;
  next();
}
