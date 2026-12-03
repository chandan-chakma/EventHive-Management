import config from "./env.js";
import { Pool} from "pg"
export const pool = new Pool({
    connectionString :config.connectionString
})
const initDB = async () => { 
    try {
        console.log("event managment database connected")

    }
    catch (error) { 
        console.log(error)
    }
}