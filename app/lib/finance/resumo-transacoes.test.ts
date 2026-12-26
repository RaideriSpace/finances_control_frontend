import { describe, expect, it } from "vitest";
import { Transacao } from "../types/transacao.type";
import { calcularResumoTransacoes } from "./resumo-transacoes";

function transacao(overrides: Partial<Transacao>): Transacao {
	return {
		id: "id",
		compra: "compra",
		acao: "compra",
		classificacao_1: "Casa",
		classificacao_2: null,
		cartao: "nubank",
		tipo: "debito",
		parcelamento: 1,
		parcela: 1,
		valor: 0,
		data_inicio: "2026-09-01",
		data_fim: "2026-09-01",
		local: null,
		data_pagamento: "2026-09-01",
		...overrides,
	};
}

describe("calcularResumoTransacoes", () => {
	it("retorna zeros para lista vazia", () => {
		expect(calcularResumoTransacoes([])).toEqual({ entradas: 0, saidas: 0, saldo: 0 });
	});

	it("soma apenas entradas", () => {
		const resumo = calcularResumoTransacoes([
			transacao({ acao: "depósito", valor: 100 }),
			transacao({ acao: "investimento", valor: 50 }),
		]);

		expect(resumo).toEqual({ entradas: 150, saidas: 0, saldo: 150 });
	});

	it("soma apenas saídas, com saldo negativo", () => {
		const resumo = calcularResumoTransacoes([
			transacao({ acao: "compra", valor: 100 }),
			transacao({ acao: "saque", valor: 30 }),
		]);

		expect(resumo).toEqual({ entradas: 0, saidas: 130, saldo: -130 });
	});

	it("soma débito e crédito juntos em entradas e saídas", () => {
		const resumo = calcularResumoTransacoes([
			transacao({ tipo: "debito", acao: "depósito", valor: 200 }),
			transacao({ tipo: "credito", acao: "compra", valor: 80 }),
			transacao({ tipo: "debito", acao: "compra", valor: 20 }),
		]);

		expect(resumo).toEqual({ entradas: 200, saidas: 100, saldo: 100 });
	});
});
