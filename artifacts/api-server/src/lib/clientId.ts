import type { Request, Response, NextFunction } from "express";

export function requireClientId(req: Request, res: Response, next: NextFunction): void {
  const clientId =
    (req.query.clientId as string | undefined) ?? (req.body?.clientId as string | undefined);
  if (!clientId || typeof clientId !== "string") {
    res.status(400).json({ error: "clientId is required" });
    return;
  }
  next();
}
