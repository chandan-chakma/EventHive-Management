import app from "./app.js";
import { initDB } from "./config/db.js";
import config from "./config/env.js";


const main = async () => { 
    initDB()
    app.listen(config.port, () => { 
        console.log(`example of server running on ${config.port}`)
    })
}
main();