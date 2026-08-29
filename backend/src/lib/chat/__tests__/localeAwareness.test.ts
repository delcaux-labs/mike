import { describe, expect, it, vi } from "vitest";
import { parseOptionalLocale } from "../requestValidation";
import { buildLocaleInstruction } from "../prompts";
import { buildMessages } from "../contextBuilders";
import { generateAssistantChatTitle } from "../../chatTitle";
import * as llm from "../../llm";

describe("locale awareness", () => {
    describe("parseOptionalLocale", () => {
        it("accepts supported locales and language tags", () => {
            expect(parseOptionalLocale("fr")).toBe("fr");
            expect(parseOptionalLocale("FR")).toBe("fr");
            expect(parseOptionalLocale("fr-FR")).toBe("fr");
            expect(parseOptionalLocale("fr-CA")).toBe("fr");
            expect(parseOptionalLocale("en")).toBe("en");
            expect(parseOptionalLocale("EN")).toBe("en");
            expect(parseOptionalLocale("en-US")).toBe("en");
            expect(parseOptionalLocale("en-GB")).toBe("en");
        });

        it("safely falls back to undefined for unsupported or malformed values", () => {
            expect(parseOptionalLocale(undefined)).toBeUndefined();
            expect(parseOptionalLocale(null)).toBeUndefined();
            expect(parseOptionalLocale("")).toBeUndefined();
            expect(parseOptionalLocale("   ")).toBeUndefined();
            expect(parseOptionalLocale("es")).toBeUndefined();
            expect(parseOptionalLocale("de")).toBeUndefined();
            expect(parseOptionalLocale(123)).toBeUndefined();
            expect(parseOptionalLocale({})).toBeUndefined();
            expect(parseOptionalLocale([])).toBeUndefined();
        });
    });

    describe("buildLocaleInstruction", () => {
        it("returns French instruction when locale is French", () => {
            const frInstruction = buildLocaleInstruction("fr");
            expect(frInstruction).toContain("LANGUAGE:");
            expect(frInstruction).toContain("French (fr)");

            const frFRInstruction = buildLocaleInstruction("fr-FR");
            expect(frFRInstruction).toContain("LANGUAGE:");
            expect(frFRInstruction).toContain("French (fr)");
        });

        it("returns empty string for English or undefined", () => {
            expect(buildLocaleInstruction("en")).toBe("");
            expect(buildLocaleInstruction("en-US")).toBe("");
            expect(buildLocaleInstruction(undefined)).toBe("");
            expect(buildLocaleInstruction("es")).toBe("");
        });
    });

    describe("buildMessages with locale", () => {
        const dummyMessages = [{ role: "user", content: "Bonjour, analysez ce contrat." }];

        it("injects French instruction into system prompt when locale is fr", () => {
            const result = buildMessages(
                dummyMessages,
                [],
                undefined,
                undefined,
                false,
                "test-nonce",
                "append",
                "fr",
            ) as { role: string; content: string }[];

            const systemMsg = result.find((m) => m.role === "system");
            expect(systemMsg).toBeDefined();
            expect(systemMsg?.content).toContain("LANGUAGE:\nYou MUST reply in French (fr)");
        });

        it("does not inject French instruction when locale is en or undefined", () => {
            const resultEn = buildMessages(
                dummyMessages,
                [],
                undefined,
                undefined,
                false,
                "test-nonce",
                "append",
                "en",
            ) as { role: string; content: string }[];

            const systemMsgEn = resultEn.find((m) => m.role === "system");
            expect(systemMsgEn?.content).not.toContain("LANGUAGE:");

            const resultDef = buildMessages(
                dummyMessages,
                [],
                undefined,
                undefined,
                false,
                "test-nonce",
                "append",
                undefined,
            ) as { role: string; content: string }[];

            const systemMsgDef = resultDef.find((m) => m.role === "system");
            expect(systemMsgDef?.content).not.toContain("LANGUAGE:");
        });
    });

    describe("generateAssistantChatTitle with locale", () => {
        it("requests French title when locale is fr", async () => {
            const completeTextSpy = vi
                .spyOn(llm, "completeText")
                .mockResolvedValueOnce("Analyse Contrat Commercial");

            const title = await generateAssistantChatTitle({
                model: "claude-sonnet-4-6",
                message: "Pouvez-vous analyser ce contrat de prestation ?",
                locale: "fr",
            });

            expect(completeTextSpy).toHaveBeenCalledWith(
                expect.objectContaining({
                    user: expect.stringContaining("The title MUST be written in French."),
                }),
            );
            expect(title).toBe("Analyse Contrat Commercial");
            completeTextSpy.mockRestore();
        });

        it("does not request French title when locale is en or undefined", async () => {
            const completeTextSpy = vi
                .spyOn(llm, "completeText")
                .mockResolvedValueOnce("Service Agreement Analysis");

            const title = await generateAssistantChatTitle({
                model: "claude-sonnet-4-6",
                message: "Please analyze this agreement.",
                locale: "en",
            });

            expect(completeTextSpy).toHaveBeenCalledWith(
                expect.objectContaining({
                    user: expect.not.stringContaining("The title MUST be written in French."),
                }),
            );
            expect(title).toBe("Service Agreement Analysis");
            completeTextSpy.mockRestore();
        });
    });
});
