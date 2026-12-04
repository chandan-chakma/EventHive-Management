import { pool } from "../../config/db.js";
import type { Events } from "./event.interface.js";

const createEventsIntoDB = async (payload: Events,organizerId:number) => { 
    const { title, description, category, date, location,total_seats, price} = payload
    const result = await pool.query(`
        INSERT INTO events(
        title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        Values($1,$2,$3,$4,$5,$6,$6,$7,$8) RETURNING *
    `, [title, description, category, date, location,
        total_seats, price, organizerId])
    return result;
}

const getEventsIntoDB = async (search?:string) => { 
    const result = await pool.query(`
        SELECT * FROM events
        WHERE (
        $1:: text IS NULL
        OR title ILIKE '%' || $1 ||'%'
        OR description ILIKE '%' || $1 || '%'
        )
        ORDER BY created_at DESC
        `,[search??null])
    return result;
}

export const eventService = {
    createEventsIntoDB,
    getEventsIntoDB
}
