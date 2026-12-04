import type { Role } from "./types/types.js";
import {Request,Response, type NextFunction} from 'express';

const auth = (...roles: Role[]) => { 
    return async (req: Request, res: Response, next: NextFunction) => { 
        try {
            const token = req.headers.authorization;
            console.log(token)

        }
        catch (error) { 
            next(error)
        }
    }



}