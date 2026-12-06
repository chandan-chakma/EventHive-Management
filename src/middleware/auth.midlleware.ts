
import type { Role } from "./types/types.js";
import {Request,Response, type NextFunction} from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config/env.js";
import { AppError } from "../utils/AppError.js";


const auth = (...roles: Role[]) => { 
    return async (req: Request, res: Response, next: NextFunction) => { 
        try {
            const authHeader = req.headers.authorization;

            if (!authHeader) { 
                return next(new AppError(401, "Unauthorized"));
            }
            const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : authHeader.trim();
            if (!token) {
                return next(new AppError(401, "Unauthorized"));
            }
            let decode: string | JwtPayload;
            try { 
                decode = jwt.verify(token, config.jwt_secret);
                
            }
            catch {
                return next(new AppError(401, "Unauthorized"));
            }
            if (typeof decode=== "string") {
                    return next(new AppError(401, "Unauthorized"));
                }

             if (
                typeof decode.id !== "number" ||
                (decode.role !== "attendee" && decode.role !== "organizer")
            ) {
                return next(new AppError(401, "Unauthorized"));
            }
            if (roles.length > 0 && !roles.includes(decode.role)) {
                return next(new AppError(403, "Forbidden"));
            }
            req.user = {
                id: decode.id,
                role:decode.role
            };
            return next();
                    
        } 
        
        catch (error) { 
            next(error)
        }
    }



}
export default auth