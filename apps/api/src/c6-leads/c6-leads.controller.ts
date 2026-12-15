import { timingSafeEqual } from "node:crypto";
import {
	Body,
	ConflictException,
	Controller,
	Headers,
	HttpCode,
	Post,
	UnauthorizedException,
} from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";
import { z } from "zod";
import { CompaniesService } from "../companies/companies.service";
import { ContactsService } from "../contacts/contacts.service";

const optionalText = (max: number) => z.string().trim().max(max).optional();

const c6LeadEventSchema = z
	.object({
		event: z.string().trim().min(1).max(100).optional(),
		data: z
			.object({
				companyName: optionalText(200),
				industry: optionalText(120),
				contactName: z.string().trim().min(1).max(200).optional(),
				phone: optionalText(40),
				email: z.string().trim().email().max(254).optional(),
				challenge: optionalText(5000),
			})
			.strict()
			.optional(),
	})
	.strict();

type C6LeadEventPayload = z.input<typeof c6LeadEventSchema>;

function safeEqual(expected: string, received: string | undefined): boolean {
	if (!expected || !received) return false;
	const a = Buffer.from(expected);
	const b = Buffer.from(received);
	return a.length === b.length && timingSafeEqual(a, b);
}

function splitName(value: string) {
	const parts = value.trim().split(/\s+/).filter(Boolean);
	return {
		firstName: parts[0] ?? "",
		lastName: parts.length > 1 ? parts.slice(1).join(" ") : undefined,
	};
}

@Controller("internal/c6-leads")
export class C6LeadsController {
	constructor(
		private readonly companies: CompaniesService,
		private readonly contacts: ContactsService,
	) {}

	@AllowAnonymous()
	@Post()
	@HttpCode(202)
	async ingest(
		@Headers("x-c6-event-secret") secret: string | undefined,
		@Body() payload: C6LeadEventPayload,
	) {
		const expected = process.env.C6_MAIL_WEBHOOK_SECRET ?? "";
		if (!safeEqual(expected, secret)) {
			throw new UnauthorizedException("Invalid C6 event secret");
		}

		const parsed = c6LeadEventSchema.safeParse(payload);
		if (!parsed.success) {
			return { status: "rejected", reason: "invalid_payload" };
		}

		const event = parsed.data.event ?? "unknown";
		if (event !== "lead.created") {
			return { status: "ignored", event };
		}

		const data = parsed.data.data ?? {};
		const email = data.email?.trim().toLowerCase() ?? "";
		const contactName = data.contactName?.trim() ?? "";

		if (!email || !contactName) {
			return { status: "rejected", reason: "email_and_contactName_required" };
		}

		const { firstName, lastName } = splitName(contactName);
		const companyName = data.companyName?.trim() ?? "";

		let companyId: string | undefined;
		if (companyName) {
			const existing = await this.companies.list({
				q: companyName,
				sort: "name",
				dir: "asc",
				page: 1,
				pageSize: 1,
				owner: [],
				industry: [],
				enrichment: [],
				source: [],
				activity: [],
				fields: {},
				archived: false,
			});
			companyId =
				existing.rows.find(
					(company) =>
						company.name.trim().toLowerCase() === companyName.toLowerCase(),
				)?.id ??
				(
					await this.companies.create({
						name: companyName,
						industry: data.industry?.trim(),
					})
				).id;
		}

		try {
			const contact = await this.contacts.create({
				firstName,
				lastName,
				email,
				phone: data.phone?.trim(),
				title: "C6 website lead",
				companyId: companyId ?? null,
			});

			return {
				status: "created",
				contactId: contact.id,
				companyId: companyId ?? null,
				source: "c6group.co.za",
			};
		} catch (error) {
			if (error instanceof ConflictException) {
				return { status: "already_exists", email };
			}
			throw error;
		}
	}
}
