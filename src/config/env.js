require("dotenv").config({ quiet: true });

const { z } = require("./zod");

const envSchema = z
    .object({
        HOST: z.string().default("localhost"),
        PORT: z.coerce.number().int().min(1).max(65535).default(3000),
        DATABASE_URL: z.string().min(1),
        JWT_ACCESS_SECRET: z.string().min(1),
        JWT_REFRESH_SECRET: z.string().min(1)
    })
    .refine(
        (env) => env.JWT_ACCESS_SECRET !== env.JWT_REFRESH_SECRET,
        {
            error: "Les secrets d'accès et de rafraîchissement doivent être différents",
            path: ["JWT_REFRESH_SECRET"]
        }
    );

const result = envSchema.safeParse(process.env);

if (!result.success) {
    const details = result.error.issues
        .map((issue) => `- ${issue.path.join(".")} : ${issue.message}`)
        .join("\n");

    throw new Error(`Configuration d'environnement invalide :\n${details}`);
}

const env = result.data;

module.exports = {
    HOST: env.HOST,
    PORT: env.PORT,
    DATABASE_URL: env.DATABASE_URL,
    ACCESS_SECRET: env.JWT_ACCESS_SECRET,
    REFRESH_SECRET: env.JWT_REFRESH_SECRET,
    ACCESS_EXPIRES_IN: "15m",
    ACCESS_EXPIRES_IN_SECONDS: 900,
    REFRESH_EXPIRES_IN: "30d"
};
