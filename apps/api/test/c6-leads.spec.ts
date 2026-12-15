import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { ConflictException } from "@nestjs/common";
import { C6LeadsController } from "../src/c6-leads/c6-leads.controller";

const contacts = {
	create: async (input: {
		firstName: string;
		lastName?: string;
		email?: string;
		phone?: string;
		title?: string;
		companyId?: string | null;
	}) => ({
		id: "contact_123",
		firstName: input.firstName,
		lastName: input.lastName ?? null,
	}),
};

const createdCompanyInputs: { name: string; industry?: string }[] = [];

const companies = {
	list: async () => ({ rows: [], total: 0, facetCounts: {} }),
	create: async (input: { name: string; industry?: string }) => {
		createdCompanyInputs.push(input);
		return {
			id: "company_123",
			name: input.name,
			domain: null,
		};
	},
};

describe("C6 lead webhook", () => {
	const originalSecret = process.env.C6_MAIL_WEBHOOK_SECRET;

	beforeEach(() => {
		process.env.C6_MAIL_WEBHOOK_SECRET = "test-secret";
		createdCompanyInputs.length = 0;
	});

	afterAll(() => {
		if (originalSecret === undefined) delete process.env.C6_MAIL_WEBHOOK_SECRET;
		else process.env.C6_MAIL_WEBHOOK_SECRET = originalSecret;
	});

	test("rejects an invalid secret", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("wrong", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "test@example.com",
					companyName: "Acme",
				},
			}),
		).rejects.toThrow("Invalid C6 event secret");
	});

	test("creates a company and contact from a C6 lead", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "test@example.com",
					phone: "0100000000",
					companyName: "Acme",
					industry: "Technology",
				},
			}),
		).resolves.toEqual({
			status: "created",
			contactId: "contact_123",
			companyId: "company_123",
			source: "c6group.co.za",
		});
		expect(createdCompanyInputs).toEqual([
			{
				name: "Acme",
				industry: "Technology",
			},
		]);
	});

	test("matches an exact company name rather than a partial search result", async () => {
		const exactCompanies = {
			list: async () => ({
				rows: [
					{ id: "company_partial", name: "Acme Holdings" },
					{ id: "company_exact", name: "Acme" },
				],
				total: 2,
				facetCounts: {},
			}),
			create: async () => {
				throw new Error("An exact company match should prevent creation");
			},
		};
		const controller = new C6LeadsController(
			exactCompanies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "test@example.com",
					companyName: "Acme",
				},
			}),
		).resolves.toEqual({
			status: "created",
			contactId: "contact_123",
			companyId: "company_exact",
			source: "c6group.co.za",
		});
	});

	test("treats duplicate contacts as already captured", async () => {
		const duplicateContacts = {
			create: async () => {
				throw new ConflictException(
					"A contact already uses that email address.",
				);
			},
		};
		const controller = new C6LeadsController(
			companies as never,
			duplicateContacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "test@example.com",
				},
			}),
		).resolves.toEqual({
			status: "already_exists",
			email: "test@example.com",
		});
	});

	test("normalizes lead email addresses before creating contacts", async () => {
		let receivedEmail: string | undefined;
		const capturingContacts = {
			create: async (input: { firstName: string; email?: string }) => {
				receivedEmail = input.email;
				return { id: "contact_normalized", firstName: input.firstName };
			},
		};
		const controller = new C6LeadsController(
			companies as never,
			capturingContacts as never,
		);

		await controller.ingest("test-secret", {
			event: "lead.created",
			data: {
				contactName: "Test Lead",
				email: "  TEST@Example.COM ",
			},
		});

		expect(receivedEmail).toBe("test@example.com");
	});

	test("rejects malformed email addresses", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "not-an-email",
				},
			}),
		).resolves.toEqual({
			status: "rejected",
			reason: "invalid_payload",
		});
	});

	test("rejects unknown payload properties", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "test@example.com",
					isAdmin: true,
				},
			} as never),
		).resolves.toEqual({
			status: "rejected",
			reason: "invalid_payload",
		});
	});

	test("rejects oversized lead fields", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "T".repeat(201),
					email: "test@example.com",
				},
			}),
		).resolves.toEqual({
			status: "rejected",
			reason: "invalid_payload",
		});
	});

	test("ignores events that are not lead.created", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "contact.updated",
				data: {},
			}),
		).resolves.toEqual({
			status: "ignored",
			event: "contact.updated",
		});
	});

	test("rejects lead events missing the contact email or name", async () => {
		const controller = new C6LeadsController(
			companies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: { email: "test@example.com" },
			}),
		).resolves.toEqual({
			status: "rejected",
			reason: "email_and_contactName_required",
		});
	});

	test("does not misreport a company conflict as a duplicate contact", async () => {
		const conflictingCompanies = {
			list: async () => ({ rows: [], total: 0, facetCounts: {} }),
			create: async () => {
				throw new ConflictException("Company creation conflict.");
			},
		};
		const controller = new C6LeadsController(
			conflictingCompanies as never,
			contacts as never,
		);

		await expect(
			controller.ingest("test-secret", {
				event: "lead.created",
				data: {
					contactName: "Test Lead",
					email: "test@example.com",
					companyName: "Acme",
				},
			}),
		).rejects.toThrow("Company creation conflict.");
	});
});
