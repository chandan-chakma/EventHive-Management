import type {Request,Response, NextFunction } from "express";
import { AppError } from "../../utils/AppError.js";
import { bookingService } from "./booking.service.js";

const createBooking = async (req: Request, res: Response, next: NextFunction) => { 
    if (!req.user) { 
        return next(new AppError(401,"Unauthorized"))
    }

    try {
        const id = req.body.event_id;
        const attendee_id = req.user.id;
        const ticketsBooked = req.body.tickets_booked
        const result = await bookingService.createBookingIntoDB(id, attendee_id, ticketsBooked);
        return res.status(201).json({
            success: true,
            message: 'Tickets booked successfully',
            data:result
        })

    }
    catch (error) { 
        next(error)
    }
}
export const bookingController = {
    createBooking
}