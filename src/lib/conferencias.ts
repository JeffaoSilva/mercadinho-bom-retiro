export interface ConferenciaHistorica {
  id: number;
  mercadinho_id: number;
  status: string;
  iniciado_em: string;
  ultima_atualizacao_em: string;
  finalizado_em: string | null;
  snapshot_completo?: boolean;
}

export interface ItemHistoricoConferencia {
  id: number;
  conferencia_id: number;
  produto_id: number;
  conferido: boolean;
  conferido_em: string | null;
  quantidade_sistema: number | null;
  quantidade_real: number | null;
  diferenca: number | null;
  observacao: string | null;
  registrado_em: string | null;
  nome_historico?: string | null;
  codigo_historico?: string | null;
  quantidade_inicial?: number | null;
  previsto?: boolean;
  produtos?: { nome: string; codigo_barras: string | null } | null;
}

export interface EventoConferencia {
  id: number;
  conferencia_id: number;
  produto_id: number | null;
  acao: string;
  antes: Record<string, unknown> | null;
  depois: Record<string, unknown> | null;
  registrado_em: string;
  responsavel_id: string | null;
  responsavel_nome: string | null;
}

export const nomeMercadinho = (id: number) => id === 1 ? "Bom Retiro" : id === 2 ? "São Francisco" : `Mercadinho ${id}`;
export const naoRegistrado = (value: unknown): string => value == null || value === "" ? "Não registrado" : String(value);
export const nomeItemConferencia = (item: ItemHistoricoConferencia) => item.nome_historico || item.produtos?.nome || `Produto #${item.produto_id}`;
export const acoesEstoque = new Set(["entrada", "retirada", "edicao", "inclusao", "remocao"]);
export const nomesAcoes: Record<string, string> = {
  inicio: "Conferência iniciada", finalizacao: "Conferência finalizada",
  inclusao: "Produto incluído na conferência", remocao: "Produto removido da conferência",
  marcacao: "Marcado como conferido", desmarcacao: "Desmarcado",
  contagem: "Quantidade real / anotação registrada", entrada: "Entrada concluída",
  retirada: "Retirada concluída", edicao: "Edição concluída",
};

export function resumoConferencia(conf: ConferenciaHistorica, itens: ItemHistoricoConferencia[], eventos: EventoConferencia[]) {
  const previstos = conf.snapshot_completo ? itens.filter(i => i.previsto === true) : null;
  const conferidos = itens.filter(i => i.conferido).length;
  const contados = itens.filter(i => i.quantidade_real !== null);
  const avaliados = contados.filter(i => i.diferenca !== null);
  const divergentes = avaliados.filter(i => i.diferenca !== 0);
  return {
    previstos: previstos?.length ?? null,
    conferidos,
    pendentes: previstos ? previstos.filter(i => !i.conferido).length : null,
    cobertura: previstos && previstos.length > 0 ? 100 * previstos.filter(i => i.conferido).length / previstos.length : null,
    contados: contados.length,
    divergentes: avaliados.length ? divergentes.length : null,
    faltas: avaliados.length ? divergentes.reduce((n, i) => n + Math.max(-(i.diferenca ?? 0), 0), 0) : null,
    sobras: avaliados.length ? divergentes.reduce((n, i) => n + Math.max(i.diferenca ?? 0, 0), 0) : null,
    entradas: eventos.filter(e => e.acao === "entrada"),
    retiradas: eventos.filter(e => e.acao === "retirada"),
    editados: new Set(eventos.filter(e => e.acao === "edicao" && e.produto_id !== null).map(e => e.produto_id)).size,
    adicionados: new Set(eventos.filter(e => e.acao === "inclusao" && e.produto_id !== null).map(e => e.produto_id)).size,
    removidos: new Set(eventos.filter(e => e.acao === "remocao" && e.produto_id !== null).map(e => e.produto_id)).size,
  };
}

export function resumoPeriodo(conferencias: ConferenciaHistorica[], itens: ItemHistoricoConferencia[], eventos: EventoConferencia[]) {
  const ids = new Set(conferencias.map(c => c.id));
  const selecionados = itens.filter(i => ids.has(i.conferencia_id));
  const acoes = eventos.filter(e => ids.has(e.conferencia_id));
  const comSnapshot = conferencias.filter(c => c.snapshot_completo);
  const snapshotIds = new Set(comSnapshot.map(c => c.id));
  const previstos = selecionados.filter(i => snapshotIds.has(i.conferencia_id) && i.previsto);
  const contados = selecionados.filter(i => i.quantidade_real !== null);
  const avaliados = contados.filter(i => i.diferenca !== null);
  const divergencias = avaliados.filter(i => i.diferenca !== 0);
  const recorrencias = new Map<string, { produto_id: number; mercadinho_id: number; nome: string; conferencias: Set<number> }>();
  for (const i of divergencias) {
    const c = conferencias.find(c => c.id === i.conferencia_id)!;
    const key = `${c.mercadinho_id}:${i.produto_id}`;
    const entry = recorrencias.get(key) ?? { produto_id: i.produto_id, mercadinho_id: c.mercadinho_id, nome: nomeItemConferencia(i), conferencias: new Set<number>() };
    entry.conferencias.add(c.id);
    recorrencias.set(key, entry);
  }
  return {
    quantidade: conferencias.length,
    cobertura: previstos.length ? 100 * previstos.filter(i => i.conferido).length / previstos.length : null,
    conferenciasComSnapshot: comSnapshot.length,
    conferenciasComContagem: conferencias.filter(c => contados.some(i => i.conferencia_id === c.id)).length,
    faltas: avaliados.length ? divergencias.reduce((n, i) => n + Math.max(-(i.diferenca ?? 0), 0), 0) : null,
    sobras: avaliados.length ? divergencias.reduce((n, i) => n + Math.max(i.diferenca ?? 0, 0), 0) : null,
    entradas: acoes.filter(e => e.acao === "entrada"),
    retiradas: acoes.filter(e => e.acao === "retirada"),
    recorrencias: [...recorrencias.values()].filter(r => r.conferencias.size > 1).sort((a, b) => b.conferencias.size - a.conferencias.size),
  };
}

// Date-only filters use the shop's timezone, not the computer/tablet timezone.
export function limitesPeriodo(inicio: string, fim: string) {
  const valid = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(`${s}T12:00:00Z`).toISOString().slice(0, 10) === s;
  if ((inicio && !valid(inicio)) || (fim && !valid(fim))) throw new Error("Informe datas válidas para o período.");
  if (inicio && fim && inicio > fim) throw new Error("A data inicial não pode ser posterior à data final.");
  return { inicio: inicio ? `${inicio}T00:00:00-03:00` : null, fim: fim ? `${fim}T23:59:59.999999-03:00` : null };
}