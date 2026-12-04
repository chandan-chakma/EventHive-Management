import express from "express"
import { authRouter } from "./modules/auth/auth.route.js";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
const app = express()

// middleware 
app.use(express.json())


app.get('/', async (req, res) => {
    res.send("sever is runing")
    console.log("server is running")
});

app.use('/api/v1/auth', authRouter);


app.use(globalErrorHandler)
export default app;