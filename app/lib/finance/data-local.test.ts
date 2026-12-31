import { describe, expect, it } from "vitest";
import { hojeISO, inicioDaSemana, mesDe, rotuloMes, rotuloSemana, somarMeses, somarSemanas } from "./data-local";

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

describe("somarSemanas", () => {
	it("navega para a semana anterior e a próxima, sempre no domingo", () => {
		// 26/12/2026 é sábado; a semana dela começa domingo 20/12/2026.
		expect(somarSemanas(new Date(2026, 11, 26), -1)).toEqual(new Date(2026, 11, 13));
		expect(somarSemanas(new Date(2026, 11, 26), 1)).toEqual(new Date(2026, 11, 27));
	});

	it("vira mês e ano", () => {
		expect(somarSemanas(new Date(2026, 11, 27), 1)).toEqual(new Date(2027, 0, 3));
		expect(somarSemanas(new Date(2027, 0, 3), -1)).toEqual(new Date(2026, 11, 27));
	});
});

describe("rotuloSemana", () => {
	it("rotula semana dentro do mesmo mês", () => {
		expect(rotuloSemana(new Date(2026, 11, 26))).toBe("20–26 de dezembro de 2026");
	});

	it("rotula semana que vira mês/ano com as duas datas completas", () => {
		expect(rotuloSemana(inicioDaSemana(new Date(2026, 11, 30)))).toBe(
			"27 de dezembro de 2026 – 2 de janeiro de 2027",
		);
	});
});

describe("hojeISO", () => {
	it("ainda é o mesmo dia entre 21h e 23h59 em UTC-3 (não vira como o toISOString em UTC)", () => {
		expect(hojeISO(new Date("2026-12-30T21:00:00-03:00"))).toBe("2026-12-30");
		expect(hojeISO(new Date("2026-12-30T23:59:59-03:00"))).toBe("2026-12-30");
	});

	it("vira o dia à meia-noite em UTC-3", () => {
		expect(hojeISO(new Date("2026-12-31T00:00:00-03:00"))).toBe("2026-12-31");
		expect(hojeISO(new Date("2027-01-01T00:00:00-03:00"))).toBe("2027-01-01");
	});
});
