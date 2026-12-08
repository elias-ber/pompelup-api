const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const pool = require("../db/pool");
const HttpError = require("../utils/HttpError");
const { hashToken } = require("../utils/crypto");
const {
    accessPayloadSchema,
    refreshPayloadSchema
} = require("../schemas/token.schema");
const {
    ACCESS_SECRET,
    REFRESH_SECRET,
    ACCESS_EXPIRES_IN,
    ACCESS_EXPIRES_IN_SECONDS,
    REFRESH_EXPIRES_IN
} = require("../config/env");

function generateAccessToken(userId) {
    return jwt.sign(
        { sub: userId, type: "access" },
        ACCESS_SECRET,
        { algorithm: "HS256", expiresIn: ACCESS_EXPIRES_IN }
    );
}

async function generateTokens(userId, db = pool) {
    const accessToken = generateAccessToken(userId);

    const refreshToken = jwt.sign(
        { sub: userId, type: "refresh", jti: crypto.randomUUID() },
        REFRESH_SECRET,
        { algorithm: "HS256", expiresIn: REFRESH_EXPIRES_IN }
    );

    const { exp } = jwt.decode(refreshToken);

    await db.query(
        `INSERT INTO refresh_tokens
            (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)`,
        [userId, hashToken(refreshToken), new Date(exp * 1000)]
    );

    return {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn: ACCESS_EXPIRES_IN_SECONDS
    };
}

function verifyToken(token, secret, schema, errorMessage) {
    try {
        const payload = jwt.verify(token, secret, {
            algorithms: ["HS256"]
        });

        return schema.parse(payload);
    } catch {
        throw new HttpError(401, errorMessage);
    }
}

function verifyAccessToken(token) {
    return verifyToken(
        token,
        ACCESS_SECRET,
        accessPayloadSchema,
        "Jeton d'accès invalide ou expiré"
    );
}

function verifyRefreshToken(token) {
    return verifyToken(
        token,
        REFRESH_SECRET,
        refreshPayloadSchema,
        "Jeton de rafraîchissement invalide ou expiré"
    );
}

module.exports = {
    generateAccessToken,
    generateTokens,
    verifyAccessToken,
    verifyRefreshToken
};
