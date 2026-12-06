import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

const createBookingIntoDB = async (
    eventId: number,
    attendeeId: number,
    ticketsBooked: number
) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const result = await client.query(`
            SELECT id, organizer_id, date, available_seats, price
            FROM events
            WHERE id = $1
            FOR UPDATE
        `, [eventId]);

        const event = result.rows[0];

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.organizer_id === attendeeId) {
            throw new AppError(403, "You cannot book your own event");
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(400, "Event already passed");
        }

        if (event.available_seats < ticketsBooked) {
            throw new AppError(
                400,
                "Insufficient seats"
            );
        }

        await client.query(`
            UPDATE events
            SET available_seats = available_seats-$1,  updated_at=NOW()
            WHERE id=$2 
            `,[ticketsBooked,eventId])

        const bookingResult = await client.query(`
            INSERT INTO bookings (
                event_id, attendee_id, tickets_booked, total_price
            )
            VALUES ($1, $2, $3, ($4::numeric * $3::integer)::numeric(10,2))
            RETURNING *
        `, [eventId, attendeeId, ticketsBooked, event.price]);

        await client.query("COMMIT");
        transactionStarted = false;

        return bookingResult.rows[0];
    } catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK");
        }
        throw error;
    } finally {
        client.release();
    }
};
export const bookingService = {
    createBookingIntoDB
}