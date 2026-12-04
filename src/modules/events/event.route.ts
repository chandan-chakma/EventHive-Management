import { Router } from "express";
import { eventController } from "./event.controller.js";
import auth from "../../middleware/auth.midlleware.js";

const router = Router();

router.post('/',auth('organizer'), eventController.createEvents)

export const eventRouter = router;