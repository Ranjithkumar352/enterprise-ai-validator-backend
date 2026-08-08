import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";

export const getCurrentUser = async (
  req: AuthRequest,
  res: Response
) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
};