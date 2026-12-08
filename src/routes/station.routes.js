const { Router } = require("express");

const asyncHandler = require("../utils/asyncHandler");
const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const controller = require("../controllers/station.controller");
const { stationIdParams } = require("../schemas/common.schema");
const {
    putReviewSchema,
    patchReviewSchema
} = require("../schemas/review.schema");

const router = Router();

// Authentification + identifiant de station valide
const guards = [
    authenticate,
    validate({ params: stationIdParams }, { firstIssue: true })
];

// Likes
router.put("/:id/like", guards, asyncHandler(controller.likeStation));
router.delete("/:id/like", guards, asyncHandler(controller.unlikeStation));

// Avis
router.put(
    "/:id/review",
    guards,
    validate({ body: putReviewSchema }),
    asyncHandler(controller.putReview)
);

router.patch(
    "/:id/review",
    guards,
    validate({ body: patchReviewSchema }),
    asyncHandler(controller.patchReview)
);

router.delete("/:id/review", guards, asyncHandler(controller.deleteReview));

module.exports = router;
