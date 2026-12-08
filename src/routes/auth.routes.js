const { Router } = require("express");

const asyncHandler = require("../utils/asyncHandler");
const validate = require("../middlewares/validate");
const controller = require("../controllers/auth.controller");
const {
    registerSchema,
    loginSchema,
    refreshTokenSchema
} = require("../schemas/auth.schema");

const router = Router();

router.post(
    "/register",
    validate({ body: registerSchema }),
    asyncHandler(controller.register)
);

router.post(
    "/login",
    validate(
        { body: loginSchema },
        { message: "Identifiants invalides", hideDetails: true }
    ),
    asyncHandler(controller.login)
);

router.post(
    "/refresh",
    validate({ body: refreshTokenSchema }, { firstIssue: true }),
    asyncHandler(controller.refresh)
);

router.post(
    "/logout",
    validate({ body: refreshTokenSchema }, { firstIssue: true }),
    asyncHandler(controller.logout)
);

module.exports = router;
