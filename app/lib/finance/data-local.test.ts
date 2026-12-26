import { describe, expect, it } from "vitest";
import { mesDe, rotuloMes, somarMeses } from "./data-local";

describe("mesDe", () => {
	it("formata ano-mês com zero à esquerda", () => {
		expect(mesDe(new Date(2026, 11, 26))).toBe("2026-12");
		expect(mesDe(new Date(2027, 0, 5))).toBe("2027-01");
	});
});

describe("somarMeses", () => {
	it("navega para o mês anterior e o próximo", () => {
		expect(somarMeses("2026-12", -1)).toBe("2026-11");
		expect(somarMeses("2026-12", 1)).toBe("2027-01");
	});

	it("vira o ano nos dois sentidos", () => {
		expect(somarMeses("2026-01", -1)).toBe("2025-12");
		expect(somarMeses("2025-12", 1)).toBe("2026-01");
	});
});

describe("rotuloMes", () => {
	it("rotula em pt-BR", () => {
		expect(rotuloMes("2026-12")).toBe("dezembro de 2026");
	});
});
