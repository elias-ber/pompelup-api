const HttpError = require("../utils/HttpError");

// À utiliser après authenticate et validate({ params: userIdParams })
function requireOwner(req, res, next) {
    if (req.user.id !== req.validated.params.id) {
        return next(new HttpError(403, "Accès refusé"));
    }

    next();
}

module.exports = requireOwner;
