import { pool } from "../../config/db.js";
import type { Events } from "./event.interface.js";

const createEventsIntoDB = async (payload: Events) => { 
    const { title, description, category, date, location,
total_seats, available_seats, price, organizer_id} = payload
    const result = await pool.query(`
        INSERT INTO events(
        title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        Values($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `, [title, description, category, date, location,
        total_seats, available_seats, price, organizer_id])
    return result;
}

export const eventService = {
    createEventsIntoDB
}
