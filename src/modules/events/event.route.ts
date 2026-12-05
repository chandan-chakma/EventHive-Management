import { Router } from "express";
import { eventController } from "./event.controller.js";
import auth from "../../middleware/auth.midlleware.js";

const router = Router();

router.post('/', auth('organizer'), eventController.createEvents);
router.get('/', eventController.getEvents);
router.get('/:id',eventController.getSingleEvent)

export const eventRouter = router;