import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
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
    const { title, description, category, date, location, total_seats, price} = payload;
    const client = await pool.connect();
    let transactionStarted = false;
    try {
        await client.query("BEGIN");
        transactionStarted = true;

        let availableSeats: number | null = null;

        if (total_seats !== undefined) {
            // Lock the event while calculating the updated capacity.
            const eventResult = await client.query(`
                SELECT id
                FROM events
                WHERE id = $1
                FOR UPDATE
            `, [id]);

            if (!eventResult.rows[0]) {
                throw new AppError(404, "Event not found");
            }

            const soldResult = await client.query(`
                SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                FROM bookings
                WHERE event_id = $1
                  AND status = 'confirmed'
            `, [id]);


            const sold = Number(soldResult.rows[0].sold);
            console.log({ id, requestedTotalSeats: total_seats, sold, availableSeats });

            if (total_seats < sold) {
                throw new AppError(400, "Validation Error", [
                    {
                        field: "total_seats",
                        message: "Cannot be less than confirmed tickets already booked"
                    }
                ]);
            }

            availableSeats = total_seats - sold;
        }

        const result = await client.query(`
            UPDATE events
            SET
                title = COALESCE($1, title),
                description = COALESCE($2, description),
                category = COALESCE($3, category),
                date = COALESCE($4, date),
                location = COALESCE($5, location),
                total_seats = COALESCE($6, total_seats),
                price = COALESCE($7, price),
                available_seats = COALESCE($9::integer, available_seats),
                updated_at = NOW()
            WHERE id = $8
            RETURNING *
        `, [
            title ?? null,
            description ?? null,
            category ?? null,
            date ?? null,
            location ?? null,
            total_seats ?? null,
            price ?? null,
            id,
            availableSeats
        ]);

        await client.query("COMMIT");
        transactionStarted = false;
        return result;
    } catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK");
        }
        throw error;
    } finally {
        client.release();
    }

}

const deleteEventFromDB = async (id: string) => { 
    const result = await pool.query(`
        DELETE FROM events as e
        WHERE e.id =$1
        AND NOT EXISTS(
        SELECT 1
        FROM bookings as b
        WHERE b.event_id=e.id
        AND b.status='confirmed')
        RETURNING e.id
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
