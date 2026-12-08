const pool = require("../db/pool");
const transaction = require("../db/transaction");
const HttpError = require("../utils/HttpError");
const { USER_FIELDS } = require("../db/fields");
const {
    hashToken,
    hashPassword,
    verifyPassword
} = require("../utils/crypto");
const {
    generateTokens,
    verifyRefreshToken
} = require("../services/token.service");

// POST /auth/register
async function register(req, res) {
    const { username, mail, password } = req.validated.body;

    const passwordHash = await hashPassword(password);

    const result = await transaction(async (db) => {
        const { rows } = await db.query(
            `INSERT INTO users
                (username, mail, password_hash)
             VALUES ($1, $2, $3)
             RETURNING ${USER_FIELDS}`,
            [username, mail, passwordHash]
        );

        const user = rows[0];
        const tokens = await generateTokens(user.id, db);

        return { user, ...tokens };
    });

    res.status(201).json(result);
}

// POST /auth/login
async function login(req, res) {
    const { mail, password } = req.validated.body;

    const { rows } = await pool.query(
        `SELECT ${USER_FIELDS}, password_hash
         FROM users
         WHERE mail = $1`,
        [mail]
    );

    const user = rows[0];

    if (!user || !(await verifyPassword(user.password_hash, password))) {
        throw new HttpError(401, "Identifiants invalides");
    }

    delete user.password_hash;

    const tokens = await generateTokens(user.id);

    res.json({ user, ...tokens });
}

// POST /auth/refresh
async function refresh(req, res) {
    const { refreshToken } = req.validated.body;

    const payload = verifyRefreshToken(refreshToken);

    const tokens = await transaction(async (db) => {
        const { rowCount } = await db.query(
            `DELETE FROM refresh_tokens
             WHERE token_hash = $1
               AND user_id = $2
               AND expires_at > NOW()`,
            [hashToken(refreshToken), payload.sub]
        );

        if (!rowCount) {
            throw new HttpError(401, "Jeton de rafraîchissement révoqué");
        }

        return generateTokens(payload.sub, db);
    });

    res.json(tokens);
}

// POST /auth/logout
async function logout(req, res) {
    const { refreshToken } = req.validated.body;

    await pool.query(
        `DELETE FROM refresh_tokens
         WHERE token_hash = $1`,
        [hashToken(refreshToken)]
    );

    res.status(204).end();
}

module.exports = {
    register,
    login,
    refresh,
    logout
};
