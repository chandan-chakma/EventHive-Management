import type { NextFunction, Request,Response } from "express";
import { eventService } from "./event.service.js";

const createEvents = async (req: Request, res: Response,next:NextFunction) => { 
    try {
        const result = await eventService.createEventsIntoDB(req.body);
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
export const eventController = {
    createEvents
}