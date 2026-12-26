import { describe, expect, it } from "vitest";
import { Transacao } from "../types/transacao.type";
import { agruparCategorias, filtrarCategoriasOcultas } from "./categorias";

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
		data_inicio: "2026-12-20",
		data_fim: "2026-12-20",
		local: null,
		data_pagamento: "2026-12-20",
		...overrides,
	};
}

describe("agruparCategorias", () => {
	it("oculta Fatura/Faturas antes do corte, deixando a próxima categoria entrar", () => {
		const resultado = agruparCategorias([
			transacao({ classificacao_1: "Fatura", acao: "pagamento", valor: 1000 }),
			transacao({ classificacao_1: "Faturas", acao: "pagamento", valor: 900 }),
			transacao({ classificacao_1: "Casa", valor: 100 }),
			transacao({ classificacao_1: "Mercado", valor: 90 }),
			transacao({ classificacao_1: "Transporte", valor: 80 }),
			transacao({ classificacao_1: "Lazer", valor: 70 }),
			transacao({ classificacao_1: "Saúde", valor: 60 }),
		]);

		expect(resultado.map((c) => c.nome)).toEqual(["Casa", "Mercado", "Transporte", "Lazer", "Saúde"]);
	});

	it("oculta variantes de caixa/espaço/acento (FATURA, ' fatura ', TRANSFERENCIA, cartao)", () => {
		const resultado = agruparCategorias([
			transacao({ classificacao_1: "FATURA", acao: "pagamento", valor: 1000 }),
			transacao({ classificacao_1: " fatura ", acao: "pagamento", valor: 900 }),
			transacao({ classificacao_1: "TRANSFERENCIA", acao: "transferência", valor: 800 }),
			transacao({ classificacao_1: "cartao", acao: "pagamento", valor: 700 }),
			transacao({ classificacao_1: "Casa", valor: 100 }),
		]);

		expect(resultado.map((c) => c.nome)).toEqual(["Casa"]);
	});
});

describe("filtrarCategoriasOcultas", () => {
	it("remove Fatura/Faturas (qualquer caixa) do top 5 vindo do backend", () => {
		const resultado = filtrarCategoriasOcultas([
			{ nome: "FATURA", valor: 999 },
			{ nome: "Casa", valor: 100 },
			{ nome: "Faturas", valor: 90 },
			{ nome: "Mercado", valor: 80 },
		]);

		expect(resultado).toEqual([
			{ nome: "Casa", valor: 100 },
			{ nome: "Mercado", valor: 80 },
		]);
	});
});
