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

const getBookings = async (req: Request, res: Response, next: NextFunction) => { 
    if (!req.user) { 
        return next(new AppError(401,"Unauthorized"))
    }
    try {
        const result = await bookingService.getBookingsIntoDB(req.user.id)
        return res.status(200).json({
            success: true,
            message: 'Bookings retrieved successfully',
            data:result.rows
        })

    }
    catch (error) { 
        next(error)
    }
}

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => { 
    if (!req.user) { 
        return next(new AppError(401,"Unauthorized"))
    }
    const rawBookingId = req.params.id;
    const bookingId = Number(rawBookingId);
    
    try {
        
        const result = await bookingService.cancelBookingsIntoDB(bookingId, req.user.id)
        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data:result
        })

    } catch (error) { 
        next(error)
    }
}
export const bookingController = {
    createBooking,
    getBookings,
    cancelBooking
}