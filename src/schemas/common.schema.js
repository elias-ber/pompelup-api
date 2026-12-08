const { z } = require("../config/zod");

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_BIGINT = 9223372036854775807n;

// UUID insensible à la casse, normalisé en minuscules
const uuid = (message = "Identifiant invalide") =>
    z
        .string({ error: message })
        .regex(UUID_REGEX, { error: message })
        .transform((value) => value.toLowerCase());

const username = z
    .string({ error: "Nom d'utilisateur invalide" })
    .regex(/^[a-zA-Z0-9_]{3,32}$/, {
        error: "Le nom d'utilisateur doit contenir entre 3 et 32 caractères (lettres, chiffres ou _)"
    });

const mail = z
    .email({ error: "Adresse e-mail invalide" })
    .max(255, { error: "L'adresse e-mail ne doit pas dépasser 255 caractères" })
    .transform((value) => value.toLowerCase());

const password = z
    .string({ error: "Mot de passe invalide" })
    .min(8, { error: "Le mot de passe doit contenir entre 8 et 128 caractères" })
    .max(128, { error: "Le mot de passe doit contenir entre 8 et 128 caractères" });

const userIdParams = z.object({
    id: uuid("Identifiant utilisateur invalide")
});

const stationIdParams = z.object({
    id: z
        .string()
        .regex(/^\d{1,19}$/, {
            error: "Identifiant de station invalide",
            abort: true
        })
        .refine(
            (value) => BigInt(value) > 0n && BigInt(value) <= MAX_BIGINT,
            { error: "Identifiant de station invalide" }
        )
});

module.exports = {
    uuid,
    username,
    mail,
    password,
    userIdParams,
    stationIdParams
};
