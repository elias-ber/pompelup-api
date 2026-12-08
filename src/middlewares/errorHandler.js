const HttpError = require("../utils/HttpError");

const UNIQUE_CONSTRAINT_MESSAGES = {
    users_username_key: "Nom d'utilisateur déjà pris",
    users_mail_key: "Adresse e-mail déjà utilisée"
};

function notFound(req, res) {
    res.status(404).json({
        error: "Route introuvable"
    });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof HttpError) {
        return res.status(err.status).json({
            error: err.message,
            ...(err.details && { details: err.details })
        });
    }

    // PostgreSQL : violation de contrainte d'unicité
    if (err.code === "23505") {
        return res.status(409).json({
            error: UNIQUE_CONSTRAINT_MESSAGES[err.constraint] ||
                "Ressource déjà existante"
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "JSON invalide"
        });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({
            error: "Corps de la requête trop volumineux"
        });
    }

    console.error(err);

    res.status(500).json({
        error: "Erreur interne du serveur"
    });
}

module.exports = {
    notFound,
    errorHandler
};
