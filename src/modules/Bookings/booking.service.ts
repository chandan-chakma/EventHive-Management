import { Result } from "pg";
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


const getBookingsIntoDB = async (id:number) => { 
    const result =await pool.query(`
        SELECT 
        b.id,
        json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location) AS event,

        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at
        FROM bookings AS b

        JOIN events as e ON e.id = b.event_id
        WHERE b.attendee_id=$1
        ORDER BY b.created_at DESC
        `,[id])
    return result
}

const cancelBookingsIntoDB = async (bookingId: number, userId: number) => {
    console.log(bookingId)
    const client = await pool.connect();
    let transactionStarted = false;

    await client.query("BEGIN");
    transactionStarted = true;
    try {
        const result = await client.query(`
            SELECT 
            b.id,
            b.event_id,
            b.attendee_id,
            b.tickets_booked,
            b.status,
            e.date
            FROM bookings AS b
            JOIN events AS e ON e.id=b.event_id
            WHERE b.id=$1
            FOR UPDATE OF b,e
            `, [bookingId])

        const booking = result.rows[0]
        if (!booking) {
            throw new AppError(404, "Booking not found");
        }

        if (booking.attendee_id !== userId) {
            throw new AppError(403, "Booking belongs to another user");
        }
        if (booking.status === "cancelled") {
            throw new AppError(409, "Booking is already cancelled");
        }

        if (new Date(booking.date).getTime() <= Date.now()) {
            throw new AppError(400, "Event has already passed");
        }
        const cancelledBooking = await client.query(`
            UPDATE bookings
            SET status = 'cancelled',
            updated_at = NOW()
            WHERE id = $1
            RETURNING *
             `, [bookingId]);

        await client.query(`
            UPDATE events
            SET  available_seats=available_seats+$1,
            updated_at =NOW()
            WHERE id=$2
            `, [booking.tickets_booked, booking.event_id])

        await client.query("COMMIT");
        transactionStarted = false;

        return cancelledBooking.rows[0]
        }
        catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK");
        }
        throw error;
    } finally {
        client.release();
    }
    
}
export const bookingService = {
    createBookingIntoDB,
    getBookingsIntoDB,
    cancelBookingsIntoDB
}