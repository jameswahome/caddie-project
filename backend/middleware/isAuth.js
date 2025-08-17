//@ts-check
import jwt from "jsonwebtoken";
import dotEnv from "dotenv";
import User from "../models/User.js";
dotEnv.config();

export const isAuth = async (req, res, next) => {
  let authHeader;
  const cookies =
    req.headers.cookie
      ?.split(";")
      .map((c) => c.trim().split("="))
      .reduce((acc, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {}) || {};

  if (cookies["refreshToken"] === undefined) {
    authHeader = req.headers.authorization;
    const bearerPrefix = "Bearer ";
    try {
      if (authHeader.startsWith(bearerPrefix)) {
        // If it does, remove the Bearer prefix
        authHeader = authHeader.slice(bearerPrefix.length).trim();
      }
    } catch (err) {}
  } else {
    authHeader = cookies["refreshToken"];
  }

  if (!authHeader) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
  if (!process.env.JWT_KEY) {
    return res.status(500).json({
      message: "Something went wrong!",
    });
  }

  try {
    const decodedToken = jwt.verify(authHeader, process.env.JWT_KEY);
    const user = await User.findById(decodedToken.userId);
    if (!user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }
    req.userId = user.id;
    req.memberId = decodedToken.memberId ?? "";
    req.caddyId = decodedToken.caddyId ?? "";
    req.role = user.role;

    req.isAuth = true;
    return next();
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong!",
    });
  }
};
