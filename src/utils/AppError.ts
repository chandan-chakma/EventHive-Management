import type { AppErrors } from "../middleware/types/types.js";

export class AppError extends Error { 
    readonly statusCode: number;
    readonly errors: AppErrors[];
    constructor(
        statusCode: number,
        message: string,
        errors:AppErrors[]=[]
       
    ) { 
        super(message)
        this.name = "AppError";
        this.statusCode = statusCode;
        this.errors=errors
    }
}