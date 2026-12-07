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
        const result = await eventService.getEventsFromDB(search);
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

const getSingleEvent = async (req: Request, res: Response,next:NextFunction) => { 
    try {
        const rawId = req.params.id;
        const id = Number(rawId);
        if (
            !/^\d+$/.test(rawId as string) ||
            !Number.isSafeInteger(id) ||
            id < 1 ||
            id > 2147483647
        ) {
            return next(new AppError(400, " invalid id"));
        }
        const result = await eventService.getSingleEventFromDB(rawId as string);
    
        if (result.rowCount === 0) { 
            return next(new AppError(404,'Event not found'))
        }
        
        return res.status(200).json({
            success: true,
            message: 'Event retrieved successfully',
            data: result.rows[0]
        })

    }
    catch (error) { 
        next(error)
    }
}


const updateEvent = async (req: Request, res: Response, next: NextFunction) => { 
    try {
        const rawId = req.params.id;
        const id = Number(rawId);
        if (
            !/^\d+$/.test(rawId as string) ||
            !Number.isSafeInteger(id) ||
            id < 1 ||
            id > 2147483647
        ) {
            return next(new AppError(400, "Validation Error", [
            { field: "id", message: "Must be a positive integer" }
        ]));
        }
         if (!req.user) {
            return next(new AppError(401, "Unauthorized"));
        }
        const body = req.body;
        const eventResult = await eventService.getSingleEventFromDB(rawId as string);
        const event = eventResult.rows[0];
        if (!event) { 
            return next(new AppError(404,'Event not found'))
        }
        if (event.organizer_id !== req.user?.id) {
            return next(new AppError(403, "not the owner"));
        }
       
       
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return next(new AppError(400, "Validation Error", [
                { field: "body", message: "Must be an object" }
            ]));
        }
        if (Object.keys(body).length === 0) {
            return next(new AppError(400, "Validation Error", [
                { field: "body", message: "Provide at least one field to update" }
            ]));
        }

        const result = await eventService.updateEventFromDB(body, rawId as string)
        
       
        return res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            data: result.rows[0]
        })
    }
    catch (error) { 
        next(error)
    }
}

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => { 
    if (!req.user) {
        return next(new AppError(401, "Unauthorized"));
    }
    try {
        const id = req.params.id;
        const eventResult = await eventService.getSingleEventFromDB(id as string);
        const event = eventResult.rows[0];

        if (!event) {
            return next(new AppError(404, "Event not found"));
        }

        if (event.organizer_id !== req.user.id) {
            return next(new AppError(403, "not the owner"));
        }
        const result = await eventService.deleteEventFromDB(id as string);
        if (result.rowCount === 0) { 
             return next(new AppError(
                400,
                "event has confirmed bookings"
            ));
        }
        return res.status(200).json({
            success: true,
            message: 'Event deleted successfully',
            data:null

        })
    }
    catch (error) { 
        next(error)
    }
}
export const eventController = {
    createEvents,
    getEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
}