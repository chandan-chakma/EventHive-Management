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

const getEventsFromDB = async (search?:string) => { 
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

const getSingleEventFromDB = async (id:string) => { 
    const result = await pool.query(`
        SELECT e.*,
        json_build_object(
        'id',u.id,
        'name',u.name,
        'email',u.email
        ) AS organizer
        FROM events AS e
        JOIN users AS u ON u.id = e.organizer_id
        WHERE e.id = $1
        `, [id])
    return result;

}

const updateEventFromDB = async (payload: Partial<Events>, id: string) => {
    const { title, description, category, date, location, total_seats, price } = payload;
    const result = pool.query(`
        UPDATE events
        SET 
        title=COALESCE($1,title), 
        description=COALESCE($2,description), category=COALESCE($3,category), 
        date=COALESCE($4,date), 
        location=COALESCE($5,location), total_seats=COALESCE($6,total_seats), 
        price=COALESCE($7,price),
        updated_at=NOW()
        WHERE id=$8 RETURNING *
        `, [title??null, description??null, category??null, date??null, location??null, total_seats??null, price??null, id])
    return result 

}

const deleteEventFromDB = async (id: string) => { 
    const result = await pool.query(`
        DELETE FROM events
        WHERE id =$1
        `, [id]);
    return result
}

export const eventService = {
    createEventsIntoDB,
    getEventsFromDB,
    getSingleEventFromDB,
    updateEventFromDB,
    deleteEventFromDB
}
