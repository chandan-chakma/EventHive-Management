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

const getEventsIntoDB = async () => { 
    const result = await pool.query(`
        SELECT * FROM events
        `)
    return result;
}

export const eventService = {
    createEventsIntoDB,
    getEventsIntoDB
}
