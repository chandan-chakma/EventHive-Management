import type { Role } from "../../middleware/types/types.js";


export interface IUser{ 
    name: string,
    email: string,
    password: string,
    role?:Role
}