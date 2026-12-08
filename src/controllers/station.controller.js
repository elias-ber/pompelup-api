const pool = require("../db/pool");
const transaction = require("../db/transaction");
const HttpError = require("../utils/HttpError");
const { REVIEW_FIELDS } = require("../db/fields");

// PUT /stations/:id/like
async function likeStation(req, res) {
    await pool.query(
        `INSERT INTO likes (user_id, station_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, station_id)
         DO NOTHING`,
        [req.user.id, req.validated.params.id]
    );

    res.status(204).end();
}

// DELETE /stations/:id/like
async function unlikeStation(req, res) {
    await pool.query(
        `DELETE FROM likes
         WHERE user_id = $1 AND station_id = $2`,
        [req.user.id, req.validated.params.id]
    );

    res.status(204).end();
}

// PUT /stations/:id/review
async function putReview(req, res) {
    const { rating, comment } = req.validated.body;
    const params = [req.user.id, req.validated.params.id, rating, comment];

    const review = await transaction(async (db) => {
        const inserted = await db.query(
            `INSERT INTO reviews
                (user_id, station_id, rating, comment)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, station_id)
             DO NOTHING
             RETURNING ${REVIEW_FIELDS}`,
            params
        );

        if (inserted.rowCount) {
            return { status: 201, data: inserted.rows[0] };
        }

        const updated = await db.query(
            `UPDATE reviews
             SET rating = $3,
                 comment = $4,
                 updated_at = NOW()
             WHERE user_id = $1 AND station_id = $2
             RETURNING ${REVIEW_FIELDS}`,
            params
        );

        if (!updated.rowCount) {
            throw new HttpError(
                409,
                "Modification concurrente, veuillez réessayer"
            );
        }

        return { status: 200, data: updated.rows[0] };
    });

    res.status(review.status).json(review.data);
}

// PATCH /stations/:id/review
async function patchReview(req, res) {
    const { rating, comment } = req.validated.body;

    const fields = [];
    const values = [req.user.id, req.validated.params.id];

    if (rating !== undefined) {
        values.push(rating);
        fields.push(`rating = $${values.length}`);
    }

    if (comment !== undefined) {
        values.push(comment);
        fields.push(`comment = $${values.length}`);
    }

    const { rows } = await pool.query(
        `UPDATE reviews
         SET ${fields.join(", ")},
             updated_at = NOW()
         WHERE user_id = $1 AND station_id = $2
         RETURNING ${REVIEW_FIELDS}`,
        values
    );

    if (!rows.length) {
        throw new HttpError(404, "Avis introuvable");
    }

    res.json(rows[0]);
}

// DELETE /stations/:id/review
async function deleteReview(req, res) {
    await pool.query(
        `DELETE FROM reviews
         WHERE user_id = $1 AND station_id = $2`,
        [req.user.id, req.validated.params.id]
    );

    res.status(204).end();
}

module.exports = {
    likeStation,
    unlikeStation,
    putReview,
    patchReview,
    deleteReview
};
