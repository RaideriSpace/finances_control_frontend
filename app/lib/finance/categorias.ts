import { Transacao, TransacaoAcao } from "../types/transacao.type";

/**
 * Categorização canônica de entrada/saída — espelha
 * TRANSACAO_ACOES_ENTRADA/SAIDA do backend (transacao.constants.ts).
 *
 * Antes desta limpeza, DashboardCards.tsx e ModalResumoAnual.tsx mantinham
 * cada um sua própria lista hardcoded, já divergentes entre si (uma incluía
 * "reembolso", que nunca existiu no enum real de ações).
 */
// "transferência" e "pagamento" (de fatura) representam só a perna de saída
// da conta de origem — a perna de entrada é um "depósito" de verdade criado
// na conta de destino pelo backend (ver CriarTransacaoUseCase), então aqui
// contam como saída normal; as duas linhas reais já deixam o total neutro.
export const ACOES_ENTRADA: readonly TransacaoAcao[] = ["depósito", "investimento"];
export const ACOES_SAIDA: readonly TransacaoAcao[] = ["pagamento", "saque", "transferência", "compra"];

export function ehEntrada(acao: TransacaoAcao): boolean {
	return ACOES_ENTRADA.includes(acao);
}

export function ehSaida(acao: TransacaoAcao): boolean {
	return ACOES_SAIDA.includes(acao);
}

// Categorias auto-preenchidas para transferência/pagamento de fatura — não são
// "gasto" no sentido de categoria de despesa (pagamento de fatura não é gasto
// novo). A exclusão dos rankings da home (top 5 do mês e categorias da
// semana) mora aqui no frontend, calculada a partir das transações que a
// home já carrega — decisão do Lucas em 26/12/2026, depois que o deploy do
// backend atrasou e "Fatura" voltou a aparecer no top 5. A cópia da regra no
// backend (CATEGORIAS_OCULTAS_DO_RESUMO em dashboard/domain/resumo-mensal.ts)
// ficou redundante/inofensiva: a home não usa mais o "categorias" de lá.
// Comparação normalizada (sem espaços nas pontas, minúsculas, sem acentos):
// classificacao_1 é texto livre e já foi gravado em maiúsculas (ex.: "BABYS",
// "FATURA") — match exato deixava variantes escaparem para os rankings.
// Espelha normalizarCategoria do backend (dashboard/domain/resumo-mensal.ts).
export function normalizarCategoria(nome: string | null | undefined): string {
	return (nome ?? "")
		.trim()
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "");
}

const CATEGORIAS_OCULTAS = new Set(["transferencia", "cartao", "fatura", "faturas"]);

export function ehCategoriaOculta(nome: string | null | undefined): boolean {
	return CATEGORIAS_OCULTAS.has(normalizarCategoria(nome));
}

export interface CategoriaResumo {
	nome: string;
	valor: number;
}

/**
 * Agrupa gastos (saída, categoria não oculta) por classificacao_1, do maior
 * para o menor. Não filtra por tipo — débito e crédito são somados juntos,
 * igual ao cálculo de "categorias" do backend (dashboard/domain/resumo-mensal.ts),
 * para dar uma visão completa do gasto por categoria independente da forma
 * de pagamento.
 */
export function agruparCategorias(transacoes: readonly Transacao[], top = 5): CategoriaResumo[] {
	const categorias = new Map<string, number>();
	for (const transacao of transacoes) {
		if (!ehSaida(transacao.acao)) continue;
		if (ehCategoriaOculta(transacao.classificacao_1)) continue;
		const nome = transacao.classificacao_1 || "Sem categoria";
		categorias.set(nome, (categorias.get(nome) ?? 0) + transacao.valor);
	}
	return [...categorias.entries()]
		.map(([nome, valor]) => ({ nome, valor }))
		.sort((a, b) => b.valor - a.valor)
		.slice(0, top);
}

/**
 * Top 5 categorias de um mês ("YYYY-MM"), calculado no cliente a partir das
 * transações que a home já carrega (listarTodas). Mesma semântica do cálculo
 * que o backend fazia em dashboard/domain/resumo-mensal.ts: o mês é o de
 * data_pagamento (com fallback para data_inicio), só ações de saída, débito
 * e crédito somados, categorias ocultas (Fatura/Faturas/Transferência/
 * Cartão, normalizadas) excluídas ANTES do corte em 5 — assim a 6ª categoria
 * preenche o top 5 em vez de ele virar top 4.
 */
export function topCategoriasDoMes(transacoes: readonly Transacao[], mes: string): CategoriaResumo[] {
	const doMes = transacoes.filter((transacao) => (transacao.data_pagamento ?? transacao.data_inicio).startsWith(mes));
	return agruparCategorias(doMes, 5);
}
