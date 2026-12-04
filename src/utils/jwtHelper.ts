import type { JwtPayload } from "jsonwebtoken";
import jwt from 'jsonwebtoken';
import config from "../config/env.js";

const generateToken = (payload: JwtPayload) => { 
    if (!config.jwt_secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(payload, config.jwt_secret, {
        expiresIn: config.jwt_expires_in
    })
}

export const jwtHelper = {generateToken}