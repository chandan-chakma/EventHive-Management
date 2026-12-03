import app from "./app.js";
import config from "./config/env.js";


const main = async() => { 
    app.listen(config.port, () => { 
        console.log(`example of server running on ${config.port}`)
    })
}
main();