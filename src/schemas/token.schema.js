const { z } = require("../config/zod");
const { uuid } = require("./common.schema");

const accessPayloadSchema = z.object({
    sub: uuid(),
    type: z.literal("access")
});

const refreshPayloadSchema = z.object({
    sub: uuid(),
    type: z.literal("refresh"),
    jti: z.string()
});

module.exports = {
    accessPayloadSchema,
    refreshPayloadSchema
};
