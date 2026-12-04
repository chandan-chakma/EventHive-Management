import dotenv from "dotenv";
import path from "path";
import type { SignOptions } from "jsonwebtoken";
dotenv.config({
    path: path.resolve(process.cwd(),'.env')
})

const jwtExpiresIn: NonNullable<SignOptions["expiresIn"]> =
    (process.env.JWT_EXPIRES_IN ?? "7d") as NonNullable<SignOptions["expiresIn"]>;

const config = { 
    port: process.env.PORT || 3000,
    connectionString: process.env.DATABASE_URL,
    jwt_secret: process.env.JWT_SECRET as string,
    jwt_expires_in: jwtExpiresIn
    
}
export default config;
