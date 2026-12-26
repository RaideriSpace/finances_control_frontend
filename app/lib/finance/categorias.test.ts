import { describe, expect, it } from "vitest";
import { Transacao } from "../types/transacao.type";
import { agruparCategorias, topCategoriasDoMes } from "./categorias";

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

describe("topCategoriasDoMes", () => {
	it("exclui Fatura (maior valor) antes do corte e a 6ª categoria preenche o top 5", () => {
		const resultado = topCategoriasDoMes(
			[
				transacao({ classificacao_1: "Fatura", acao: "pagamento", valor: 1000 }),
				transacao({ classificacao_1: "Casa", valor: 100 }),
				transacao({ classificacao_1: "Mercado", valor: 90 }),
				transacao({ classificacao_1: "Transporte", valor: 80 }),
				transacao({ classificacao_1: "Lazer", valor: 70 }),
				transacao({ classificacao_1: "Saúde", valor: 60 }),
				transacao({ classificacao_1: "Pets", valor: 50 }),
			],
			"2026-12",
		);

		expect(resultado.map((c) => c.nome)).toEqual(["Casa", "Mercado", "Transporte", "Lazer", "Saúde"]);
	});

	it("filtra pelo mês de data_pagamento, com fallback para data_inicio, e ignora entradas", () => {
		const resultado = topCategoriasDoMes(
			[
				// Mês anterior: fora.
				transacao({ classificacao_1: "Casa", valor: 500, data_pagamento: "2026-11-30", data_inicio: "2026-11-30" }),
				// Sem data_pagamento: vale data_inicio (dezembro) — dentro.
				transacao({ classificacao_1: "Mercado", valor: 90, data_pagamento: null, data_inicio: "2026-12-05" }),
				// data_pagamento em janeiro manda, mesmo com data_inicio em dezembro: fora.
				transacao({ classificacao_1: "Lazer", valor: 400, data_pagamento: "2027-01-02", data_inicio: "2026-12-28" }),
				// Entrada não é gasto: fora.
				transacao({ classificacao_1: "Salário", acao: "depósito", valor: 3000 }),
				transacao({ classificacao_1: "Casa", valor: 100 }),
			],
			"2026-12",
		);

		expect(resultado).toEqual([
			{ nome: "Casa", valor: 100 },
			{ nome: "Mercado", valor: 90 },
		]);
	});

	it("soma débito e crédito juntos na mesma categoria", () => {
		const resultado = topCategoriasDoMes(
			[
				transacao({ classificacao_1: "Mercado", tipo: "debito", valor: 60 }),
				transacao({ classificacao_1: "Mercado", tipo: "credito", valor: 50 }),
				transacao({ classificacao_1: "Casa", tipo: "debito", valor: 100 }),
			],
			"2026-12",
		);

		expect(resultado).toEqual([
			{ nome: "Mercado", valor: 110 },
			{ nome: "Casa", valor: 100 },
		]);
	});
});
