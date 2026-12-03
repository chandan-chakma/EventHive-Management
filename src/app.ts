import express from "express"
const app = express()


app.get('/', async (req, res) => {
    res.send("sever is runing")
    console.log("server is running")

})

export default app;