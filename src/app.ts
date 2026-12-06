import express from "express"
import { authRouter } from "./modules/auth/auth.route.js";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import { eventRouter } from "./modules/events/event.route.js";
import { bookingRouter } from "./modules/Bookings/booking.route.js";

const app = express()

// middleware 
app.use(express.json())


app.get('/', async (req, res) => {
    res.send("sever is runing")
    console.log("server is running")
});

app.use('/api/v1/auth', authRouter);

app.use('/api/v1/events', eventRouter);
app.use('/api/v1/bookings', bookingRouter)



app.use(globalErrorHandler)
export default app;