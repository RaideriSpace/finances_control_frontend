import { formatarMoeda } from "@/app/lib/format";
import { ResumoTransacoes } from "@/app/lib/finance/resumo-transacoes";

interface ResumoLancamentosProps {
	resumo: ResumoTransacoes;
}

/**
 * Resumo compacto (big numbers) dos lançamentos atualmente filtrados —
 * versão resumida dos cards da home. Componente apenas de apresentação:
 * o cálculo vive em `calcularResumoTransacoes` (app/lib/finance).
 */
export function ResumoLancamentos({ resumo }: ResumoLancamentosProps) {
	return (
		<section aria-label="Resumo dos lançamentos filtrados" className="grid grid-cols-3 gap-s sm:gap-m">
			<article className="card relative overflow-hidden !p-s sm:!p-m">
				<div className="absolute top-0 left-0 w-full h-1 bg-primary" />
				<p className="text-[10px] font-bold uppercase tracking-widest text-primary-ex-light">Entradas</p>
				<p className="mt-xs text-lg sm:text-2xl font-bold tabular-nums text-positive break-all">{formatarMoeda(resumo.entradas)}</p>
			</article>
			<article className="card relative overflow-hidden !p-s sm:!p-m">
				<div className="absolute top-0 left-0 w-full h-1 bg-secondary" />
				<p className="text-[10px] font-bold uppercase tracking-widest text-secondary-ex-light">Saídas</p>
				<p className="mt-xs text-lg sm:text-2xl font-bold tabular-nums text-negative break-all">-{formatarMoeda(resumo.saidas)}</p>
			</article>
			<article className="card relative overflow-hidden !p-s sm:!p-m">
				<div className="absolute top-0 left-0 w-full h-1 bg-tertiary" />
				<p className="text-[10px] font-bold uppercase tracking-widest text-tertiary-ex-light">Saldo</p>
				<p className={`mt-xs text-lg sm:text-2xl font-bold tabular-nums break-all ${resumo.saldo >= 0 ? "text-positive" : "text-negative"}`}>
					{formatarMoeda(resumo.saldo)}
				</p>
			</article>
		</section>
	);
}
