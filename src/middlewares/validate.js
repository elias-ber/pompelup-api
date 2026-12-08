const HttpError = require("../utils/HttpError");

function formatIssues(issues) {
    return issues.map((issue) => ({
        field: issue.path.join(".") || null,
        message: issue.message
    }));
}

/**
 * Valide req.body / req.params avec des schémas Zod.
 * Les données validées (et transformées) sont exposées dans req.validated.
 *
 * Options :
 *  - message      : message d'erreur global (défaut : "Données invalides")
 *  - hideDetails  : n'expose pas le détail des erreurs (ex. connexion)
 *  - firstIssue   : renvoie le premier message Zod comme message principal
 */
function validate(schemas, options = {}) {
    const {
        message = "Données invalides",
        hideDetails = false,
        firstIssue = false
    } = options;

    return (req, res, next) => {
        req.validated = req.validated || {};

        for (const [source, schema] of Object.entries(schemas)) {
            const result = schema.safeParse(req[source] ?? {});

            if (!result.success) {
                const { issues } = result.error;

                if (hideDetails) {
                    return next(new HttpError(400, message));
                }

                return next(new HttpError(
                    400,
                    firstIssue ? issues[0].message : message,
                    firstIssue ? undefined : formatIssues(issues)
                ));
            }

            req.validated[source] = result.data;
        }

        next();
    };
}

module.exports = validate;
