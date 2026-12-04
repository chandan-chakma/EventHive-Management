
import type { Role } from "./types/types.js";
import {Request,Response, type NextFunction} from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config/env.js";
import { pool } from "../config/db.js";

const auth = (...roles: Role[]) => { 
    return async (req: Request, res: Response, next: NextFunction) => { 
        try {
            const token = req.headers.authorization;
            console.log(token);
            if (!token) { 
                return res.status(401).json({ 
                    success: false,
                    message:"Unauthorize access"
                })
            }

            const decode = jwt.verify(token, config.jwt_secret) as JwtPayload
            // console.log(decode)
            const user = await pool.query(`
                SELECT * FROM users
                WHERE id=$1
                `, [decode.id])

            if (user.rowCount === 0) { 
                return res.status(404).json({
                    success: false,
                    message:'user not found'
                })
            }
             if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorize access!!',
                });
            }
            req.user = decode;
        }
        catch (error) { 
            next(error)
        }
    }



}
export default auth