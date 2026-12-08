const crypto = require("node:crypto");
const argon2 = require("argon2");

function hashToken(token) {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

function hashPassword(password) {
    return argon2.hash(password, {
        type: argon2.argon2id
    });
}

function verifyPassword(hash, password) {
    return argon2.verify(hash, password);
}

module.exports = {
    hashToken,
    hashPassword,
    verifyPassword
};
