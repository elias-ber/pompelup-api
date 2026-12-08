const { z } = require("../config/zod");
const { username, mail, password } = require("./common.schema");

const updateUserSchema = z
    .object({
        username: username.optional(),
        mail: mail.optional(),
        password: password.optional(),
        currentPassword: z
            .string({ error: "Mot de passe actuel requis" })
            .max(128, { error: "Mot de passe actuel invalide" })
            .optional()
    })
    .refine(
        (data) =>
            data.username !== undefined ||
            data.mail !== undefined ||
            data.password !== undefined,
        { error: "Aucun champ à mettre à jour" }
    )
    .refine(
        (data) =>
            (data.mail === undefined && data.password === undefined) ||
            data.currentPassword !== undefined,
        {
            error: "Mot de passe actuel requis pour modifier l'e-mail ou le mot de passe",
            path: ["currentPassword"]
        }
    );

module.exports = {
    updateUserSchema
};
