const { z } = require("../config/zod");
const { username, mail, password } = require("./common.schema");

const registerSchema = z.object({
    username,
    mail,
    password
});

const loginSchema = z.object({
    mail,
    password: z.string().min(1).max(128)
});

const refreshTokenSchema = z.object({
    refreshToken: z
        .string({ error: "Jeton de rafraîchissement requis" })
        .min(1, { error: "Jeton de rafraîchissement requis" })
});

module.exports = {
    registerSchema,
    loginSchema,
    refreshTokenSchema
};
