import { afterAll } from "bun:test";

// Set OAuth test credentials before any test module imports @crm/auth.
// The auth package snapshots provider configuration at module initialization.
if (!process.env.GOOGLE_CLIENT_ID) {
	process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
}
if (!process.env.GOOGLE_CLIENT_SECRET) {
	process.env.GOOGLE_CLIENT_SECRET = "test-google-client-secret";
}

afterAll(async () => {
	if (!process.env.DATABASE_URL) return;
	const { db } = await import("@crm/db");
	await db.$disconnect();
});
