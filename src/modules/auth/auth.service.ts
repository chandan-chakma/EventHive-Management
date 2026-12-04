import bcrypt from "bcrypt"
import { pool } from "../../config/db.js";
import type { IUser } from "./auth.interface.js";
import jwt, { type SignOptions } from 'jsonwebtoken';
import config from "../../config/env.js";
import { jwtHelper } from "../../utils/jwtHelper.js";
import { AppError } from "../../utils/AppError.js";


const createUserIntoDB = async (payload:IUser) => { 
    const { name, email, password, role } = payload;
    const hashPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(`
        INSERT INTO users(name,email,password,role)
        Values($1,$2,$3,COALESCE ($4,'attendee')) ON CONFLICT  (email) DO NOTHING RETURNING id,name,email,role,created_at,updated_at
        `, [name, email, hashPassword, role]);
    return result;
}

const loginUserIntoDB = async (payload: { email: string, password: string }) => { 
    const { email, password } = payload;
    const user = await pool.query(`
        SELECT * FROM users
        WHERE email=$1
        `, [email])
    if (user.rowCount === 0) { 
        throw new AppError(401,"Invalid email or password")
    }
    const matchPassword = await bcrypt.compare(password, user.rows[0].password)
    if (!matchPassword) { 
        throw new AppError(401,"Invalid email or password")
    }

    const jwtPayload = {
        id:user.rows[0].id,
        role:user.rows[0].role,
    }
    
    const token = jwtHelper.generateToken(jwtPayload);
    const userData = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    };

    return {token,user:userData}
}

export const authService = {
    createUserIntoDB,
    loginUserIntoDB
}