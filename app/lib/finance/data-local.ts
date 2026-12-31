import { Transacao } from "../types/transacao.type";

/**
 * Interpreta uma string "YYYY-MM-DD" (com ou sem sufixo de hora) como data
 * local. `new Date("YYYY-MM-DD")` é interpretado pelo JS como meia-noite UTC;
 * em fusos horários negativos isso pode "empurrar" a data para o dia/mês
 * anterior ao ler de volta com `.getMonth()`/`.getFullYear()` (que usam hora
 * local). Mesma técnica já usada no backend (transacoes/domain/parcelamento.ts).
 */
export function parseDataLocal(data: string): Date {
	const [ano, mes, dia] = data.slice(0, 10).split("-").map(Number);
	return new Date(ano, mes - 1, dia);
}

/** Meia-noite local do domingo da semana de `referencia` (a própria data, se já for domingo). */
export function inicioDaSemana(referencia: Date): Date {
	const inicio = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate());
	inicio.setDate(inicio.getDate() - inicio.getDay());
	return inicio;
}

/** Transações cuja data de pagamento cai na semana (domingo–sábado) de `referencia`. */
export function transacoesDaSemana(transacoes: readonly Transacao[], referencia: Date): Transacao[] {
	const inicio = inicioDaSemana(referencia);
	const fim = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 7);
	return transacoes.filter((transacao) => {
		if (!transacao.data_pagamento) return false;
		const data = parseDataLocal(transacao.data_pagamento);
		return data >= inicio && data < fim;
	});
}

/** Mês de `referencia` em "YYYY-MM" (hora local). */
export function mesDe(referencia: Date): string {
	return `${referencia.getFullYear()}-${String(referencia.getMonth() + 1).padStart(2, "0")}`;
}

/** Soma `delta` meses a um mês "YYYY-MM", virando o ano quando precisa. */
export function somarMeses(mes: string, delta: number): string {
	const [ano, mesNumero] = mes.split("-").map(Number);
	return mesDe(new Date(ano, mesNumero - 1 + delta, 1));
}

/** Rótulo de um mês "YYYY-MM" em pt-BR, ex.: "dezembro de 2026". */
export function rotuloMes(mes: string): string {
	return new Date(`${mes}-01T12:00:00`).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

/** Domingo da semana `delta` semanas depois da semana de `referencia` (negativo volta). */
export function somarSemanas(referencia: Date, delta: number): Date {
	const inicio = inicioDaSemana(referencia);
	return new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + delta * 7);
}

/** Rótulo da semana (domingo–sábado) de `referencia`, ex.: "20–26 de dezembro de 2026". */
export function rotuloSemana(referencia: Date): string {
	const inicio = inicioDaSemana(referencia);
	const fim = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 6);
	const diaMesAno = (data: Date) =>
		data.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
	if (inicio.getMonth() === fim.getMonth() && inicio.getFullYear() === fim.getFullYear()) {
		const mesAno = inicio.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
		return `${inicio.getDate()}–${fim.getDate()} de ${mesAno}`;
	}
	return `${diaMesAno(inicio)} – ${diaMesAno(fim)}`;
}

/**
 * Data de hoje em "YYYY-MM-DD" no fuso America/Sao_Paulo (UTC-3), para
 * preencher o campo de data dos lançamentos. Não usar
 * `new Date().toISOString().split("T")[0]`: toISOString é UTC, então a
 * partir das 21h (UTC-3) ele já devolve o dia seguinte.
 */
export function hojeISO(referencia: Date = new Date()): string {
	const partes = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Sao_Paulo",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(referencia);
	const valor = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? "";
	return `${valor("year")}-${valor("month")}-${valor("day")}`;
}
