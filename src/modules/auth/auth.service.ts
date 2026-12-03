import bcrypt from "bcrypt"
import { pool } from "../../config/db.js";
import type { IUser } from "./auth.interface.js";
const createUserIntoDB = async (payload:IUser) => { 
    const { name, email, password, role } = payload;
    const hashPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(`
        INSERT INTO users(name,email,password,role)
        Values($1,$2,$3,COALESCE ($4,'attendee')) ON CONFLICT  (email) DO NOTHING RETURNING id,name,email,role,created_at,updated_at
        `, [name, email, hashPassword, role]);
    return result;
    

}

export const authService = {
    createUserIntoDB
}