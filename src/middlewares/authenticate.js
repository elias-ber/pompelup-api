const pool = require("../db/pool");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/HttpError");
const { USER_FIELDS } = require("../db/fields");
const { verifyAccessToken } = require("../services/token.service");

const authenticate = asyncHandler(async (req, res, next) => {
    const match = req.headers.authorization?.match(/^Bearer (\S+)$/i);

    if (!match) {
        throw new HttpError(401, "Jeton d'accès requis");
    }

    const payload = verifyAccessToken(match[1]);

    const { rows } = await pool.query(
        `SELECT ${USER_FIELDS}
         FROM users
         WHERE id = $1`,
        [payload.sub]
    );

    if (!rows.length) {
        throw new HttpError(401, "L'utilisateur n'existe plus");
    }

    req.user = rows[0];

    next();
});

module.exports = authenticate;
