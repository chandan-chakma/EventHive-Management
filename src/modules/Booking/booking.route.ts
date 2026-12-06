import { Router } from "express";
import auth from "../../middleware/auth.midlleware.js";
import { bookingController } from "./booking.controller.js";

const router = Router();
router.post('/',auth('attendee',"organizer"),bookingController.createBooking);

export const bookingRouter = router;