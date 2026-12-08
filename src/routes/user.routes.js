const { Router } = require("express");

const asyncHandler = require("../utils/asyncHandler");
const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const requireOwner = require("../middlewares/requireOwner");
const controller = require("../controllers/user.controller");
const { userIdParams } = require("../schemas/common.schema");
const { updateUserSchema } = require("../schemas/user.schema");

const router = Router();

const validateUserId = validate(
    { params: userIdParams },
    { firstIssue: true }
);

router.get("/me", authenticate, controller.getMe);

router.patch(
    "/:id",
    authenticate,
    validateUserId,
    requireOwner,
    validate({ body: updateUserSchema }),
    asyncHandler(controller.updateUser)
);

router.delete(
    "/:id",
    authenticate,
    validateUserId,
    requireOwner,
    asyncHandler(controller.deleteUser)
);

router.get(
    "/:id/likes",
    authenticate,
    validateUserId,
    requireOwner,
    asyncHandler(controller.getUserLikes)
);

router.get(
    "/:id/reviews",
    authenticate,
    validateUserId,
    asyncHandler(controller.getUserReviews)
);

module.exports = router;
