import type { NextFunction, Request,Response } from "express";
import { eventService } from "./event.service.js";
import { AppError } from "../../utils/AppError.js";

const createEvents = async (req: Request, res: Response, next: NextFunction) => { 
    if (!req.user) {
    return next(new AppError(401, "Unauthorized"));
}
    try {
        const result = await eventService.createEventsIntoDB(req.body,req.user.id);
        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data:result.rows[0]
        })
    }
    catch (error) { 
        next(error);
    }
}

const getEvents = async (req: Request, res: Response, next: NextFunction) => { 
    try {
        const search = typeof req.query.search === 'string' ? req.query.search.trim() || undefined : undefined;
        const result = await eventService.getEventsIntoDB(search);
        return res.status(200).json({
            success: true,
            message: 'Events retrieved successfully',
            data:result.rows
        })

    }
    catch (error) { 
        next(error)
    }
}
export const eventController = {
    createEvents,
    getEvents
}