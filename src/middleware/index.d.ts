import type { JwtPayload } from "jsonwebtoken";
import type { Role } from "./types/types.js";

declare global{
    namespace Express {
        interface Request {
            user?: {
                id: number;
                role: Role;
            }
        }
    }
}
