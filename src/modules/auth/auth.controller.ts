import { AppError } from "../../utils/AppError.js";
import { authService } from "./auth.service.js"; import type { NextFunction, Request, Response } from "express";

const signUpUser = async (req: Request, res: Response,next:NextFunction) => { 
    const body = req.body;
    const errors: { field: string; message: string }[] = [];

    if (!body || typeof body !== "object" || Array.isArray(body)) {
    return next(new AppError(400, "Validation Error", [
        { field: "body", message: "Request body must be an object" }
    ]));
}

    if (typeof body.name !== "string" || !body.name.trim()) {
        return next(new AppError(400, "Validation Error", [
            { field: "name", message: "name is required" }
        ])
        );
    }

    if (typeof body.email !== "string" || !body.email.trim()) {
        return next(new AppError(400, "Validation Error", [
            { field: "email", message: "email is required" }
        ])
        )
    }

    if (typeof body.password !== "string" || body.password.length === 0) {
        return next(new AppError(400, "Validation Error", [
            { field: "password", message: "Password is required" }
        ])
        )
    }

    const role = body.role;
    if (role !== undefined && role !== 'attendee' && role !== 'organizer') {
        return next(new AppError(400, "Validation Error", [
    { field: "role", message: "Role must be attendee or organizer" }
]));
    }
    try {
        const result = await authService.createUserIntoDB(req.body);
        if (result.rows.length===0) { 
           throw new AppError(409,"Email already registered")
        }

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: result.rows[0]
        })
    }
    catch (error: unknown) { 
        next(error)
        // res.status(500).json({
        //     success: false,
        //     message: error?.message,
        //     error:error
        // })
    }

}

const loginUser = async (req: Request, res: Response, next: NextFunction) => { 
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
            return next(new AppError(400, "Validation Error", [
                { field: "body", message: "Request body must be an object" }
            ]));
        }

        if (typeof body.email !== "string" || !body.email.trim()) {
            return next(new AppError(400, "Validation Error", [
                { field: "email", message: "Email is required" }
            ]));
        }

        if (typeof body.password !== "string" || !body.password) {
            return next(new AppError(400, "Validation Error", [
                { field: "password", message: "Password is required" }
            ]));
        }
    try {
       
        const result = await authService.loginUserIntoDB(body);
        
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: result    
        })
    }
    catch (error: unknown) {
        next(error)
    }
   
}

export const authController = {
    signUpUser,
    loginUser

}
