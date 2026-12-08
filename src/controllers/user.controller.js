const pool = require("../db/pool");
const transaction = require("../db/transaction");
const HttpError = require("../utils/HttpError");
const { hashPassword, verifyPassword } = require("../utils/crypto");
const {
    USER_FIELDS,
    PUBLIC_USER_FIELDS,
    REVIEW_FIELDS
} = require("../db/fields");

// GET /users/me
function getMe(req, res) {
    res.json(req.user);
}

// PATCH /users/:id
async function updateUser(req, res) {
    const {
        username,
        mail,
        password,
        currentPassword
    } = req.validated.body;

    const fields = [];
    const values = [];

    function addField(column, value) {
        values.push(value);
        fields.push(`${column} = $${values.length}`);
    }

    if (username !== undefined) {
        addField("username", username);
    }

    if (mail !== undefined) {
        addField("mail", mail);
    }

    if (password !== undefined) {
        addField("password_hash", await hashPassword(password));
    }

    const sensitiveUpdate = password !== undefined || mail !== undefined;

    const user = await transaction(async (db) => {
        if (sensitiveUpdate) {
            const { rows } = await db.query(
                `SELECT password_hash
                 FROM users
                 WHERE id = $1
                 FOR UPDATE`,
                [req.user.id]
            );

            if (
                !rows.length ||
                !(await verifyPassword(rows[0].password_hash, currentPassword))
            ) {
                throw new HttpError(403, "Mot de passe actuel incorrect");
            }
        }

        values.push(req.user.id);

        const { rows } = await db.query(
            `UPDATE users
             SET ${fields.join(", ")},
                 updated_at = NOW()
             WHERE id = $${values.length}
             RETURNING ${USER_FIELDS}`,
            values
        );

        if (!rows.length) {
            throw new HttpError(404, "Utilisateur introuvable");
        }

        // Révocation de toutes les sessions après un changement sensible
        if (sensitiveUpdate) {
            await db.query(
                `DELETE FROM refresh_tokens
                 WHERE user_id = $1`,
                [req.user.id]
            );
        }

        return rows[0];
    });

    res.json(user);
}

// DELETE /users/:id
async function deleteUser(req, res) {
    const { rowCount } = await pool.query(
        `DELETE FROM users
         WHERE id = $1`,
        [req.user.id]
    );

    if (!rowCount) {
        throw new HttpError(404, "Utilisateur introuvable");
    }

    res.status(204).end();
}

// GET /users/:id/likes
async function getUserLikes(req, res) {
    const { rows } = await pool.query(
        `SELECT user_id, station_id, created_at
         FROM likes
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [req.validated.params.id]
    );

    res.json(rows);
}

// GET /users/:id/reviews
async function getUserReviews(req, res) {
    const { id } = req.validated.params;

    const { rows: users } = await pool.query(
        `SELECT ${PUBLIC_USER_FIELDS}
         FROM users
         WHERE id = $1`,
        [id]
    );

    if (!users.length) {
        throw new HttpError(404, "Utilisateur introuvable");
    }

    const { rows } = await pool.query(
        `SELECT ${REVIEW_FIELDS}
         FROM reviews
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [id]
    );

    res.json(rows);
}

module.exports = {
    getMe,
    updateUser,
    deleteUser,
    getUserLikes,
    getUserReviews
};
