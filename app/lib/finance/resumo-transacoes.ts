import { Transacao } from "../types/transacao.type";
import { ehEntrada } from "./categorias";

export interface ResumoTransacoes {
	entradas: number;
	saidas: number;
	saldo: number;
}

/**
 * Totais de entradas/saídas/saldo de um conjunto de transações (tipicamente
 * os lançamentos atualmente filtrados na tela de lançamentos).
 *
 * Diferente de `calcularResumoMensal` (resumo-mensal.ts), que soma apenas
 * transações de débito para o dashboard/resumo anual, aqui débito e crédito
 * são somados juntos — o objetivo é bater com o que está listado na tela,
 * usando a categorização canônica `ehEntrada`, igual ao sinal +/- de cada
 * linha da lista.
 */
export function calcularResumoTransacoes(transacoes: readonly Transacao[]): ResumoTransacoes {
	const entradas = transacoes.reduce(
		(acc, transacao) => (ehEntrada(transacao.acao) ? acc + transacao.valor : acc),
		0,
	);
	const saidas = transacoes.reduce(
		(acc, transacao) => (!ehEntrada(transacao.acao) ? acc + transacao.valor : acc),
		0,
	);

	return { entradas, saidas, saldo: entradas - saidas };
}
