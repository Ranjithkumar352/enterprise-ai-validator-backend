import jwt, { SignOptions } from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "development-secret";

export const generateToken = (
  userId: string
): string => {
  const options: SignOptions = {
    expiresIn: "7d",
  };

  return jwt.sign(
    { userId },
    JWT_SECRET,
    options
  );
};