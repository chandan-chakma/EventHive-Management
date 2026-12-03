import config from "./env.js";
import { Pool} from "pg"
export const pool = new Pool({
    connectionString :config.connectionString
})
export const initDB = async () => { 
    try {
        console.log("event managment database connected");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(100) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK(role IN ('attendee','organizer')),
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            )
            `)

    }
    catch (error) { 
        console.log(error)
    }
}

