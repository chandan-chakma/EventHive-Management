import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

const globalErrorHandler=(err:any, req:Request, res:Response, next:NextFunction) => {
    if (res.headersSent) { 
       return next(err)
    }

    if (err instanceof AppError) { 
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors.length > 0 ? { errors: err.errors } : {})
        })
  }
    console.error("Unhandled request error:", err);
  res.status(500).json({
    success: false,
    message:  "Internal Server Error",
  });
};
export default globalErrorHandler;