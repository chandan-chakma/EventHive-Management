import { Router } from "express";
import auth from "../../middleware/auth.midlleware.js";
import { bookingController } from "./booking.controller.js";

const router = Router();
router.post('/', auth('attendee', "organizer"), bookingController.createBooking);
router.get('/', auth("attendee", "organizer"), bookingController.getBookings);
router.patch('/:id/cancel',auth("attendee","organizer"),bookingController.cancelBooking)

export const bookingRouter = router;