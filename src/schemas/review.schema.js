const { z } = require("../config/zod");

const rating = z
    .int({ error: "La note doit être un entier compris entre 1 et 5" })
    .min(1, { error: "La note doit être un entier compris entre 1 et 5" })
    .max(5, { error: "La note doit être un entier compris entre 1 et 5" });

const comment = z
    .string({ error: "Commentaire invalide" })
    .max(500, { error: "Le commentaire ne doit pas dépasser 500 caractères" })
    .nullable();

// PUT : création ou remplacement complet
const putReviewSchema = z.object({
    rating,
    comment: comment.default(null)
});

// PATCH : mise à jour partielle
const patchReviewSchema = z
    .object({
        rating: rating.optional(),
        comment: comment.optional()
    })
    .refine(
        (data) => data.rating !== undefined || data.comment !== undefined,
        { error: "Aucun champ à mettre à jour" }
    );

module.exports = {
    putReviewSchema,
    patchReviewSchema
};
