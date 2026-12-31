import { supabase } from "@/integrations/supabase/client";
import { limitesPeriodo, type ConferenciaHistorica, type ItemHistoricoConferencia, type EventoConferencia } from "@/lib/conferencias";

export async function rpcConferencia<T = any>(nome: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await (supabase as any).rpc(nome, args);
  if (error) throw new Error(error.message || "Não foi possível concluir a operação da conferência.");
  return data as T;
}

async function todasPaginas<T>(consulta: (inicio: number, fim: number) => any): Promise<T[]> {
  const rows: T[] = [];
  for (let inicio = 0; ; inicio += 1000) {
    const { data, error } = await consulta(inicio, inicio + 999);
    if (error) throw new Error("Não foi possível carregar o histórico completo. Tente novamente.");
    if (!data) throw new Error("Consulta sem dados. Nenhum resultado parcial foi exibido.");
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

export interface EventoOperacaoConferencia {
  conferenciaId: number;
  produtoId: number | null;
  acao: "entrada" | "retirada" | "edicao";
  antes?: Record<string, unknown> | null;
  depois?: Record<string, unknown> | null;
  operacaoTipo?: "entrada" | "retirada";
  operacaoId?: number;
  chaveIdempotencia?: string;
}

export async function registrarEventoConferencia(args: EventoOperacaoConferencia) {
  const payload: Record<string, unknown> = {
    p_conferencia_id: args.conferenciaId,
    p_produto_id: args.produtoId,
    p_acao: args.acao,
    p_antes: args.antes ?? null,
    p_depois: args.depois ?? null,
  };
  if (args.operacaoTipo) payload.p_operacao_tipo = args.operacaoTipo;
  if (args.operacaoId != null) payload.p_operacao_id = args.operacaoId;
  if (args.chaveIdempotencia) payload.p_chave_idempotencia = args.chaveIdempotencia;
  return rpcConferencia<number>("conferencia_registrar_evento", payload);
}

export async function carregarHistoricoConferencias(inicio: string, fim: string, mercadinho: string) {
  const periodo = limitesPeriodo(inicio, fim);
  const conferencias = await todasPaginas<ConferenciaHistorica>((start, end) => {
    let q = (supabase as any).from("conferencias_estoque").select("*").eq("status", "finalizada");
    if (mercadinho !== "ambos") q = q.eq("mercadinho_id", Number(mercadinho));
    if (periodo.inicio) q = q.gte("finalizado_em", periodo.inicio);
    if (periodo.fim) q = q.lte("finalizado_em", periodo.fim);
    return q.order("finalizado_em", { ascending: false }).order("id", { ascending: false }).range(start, end);
  });
  const itens: ItemHistoricoConferencia[] = [];
  const eventos: EventoConferencia[] = [];
  // Bounded IN lists avoid URL limits; every child collection is paginated.
  for (let offset = 0; offset < conferencias.length; offset += 100) {
    const ids = conferencias.slice(offset, offset + 100).map(c => c.id);
    const [rows, actions] = await Promise.all([
      todasPaginas<ItemHistoricoConferencia>((start, end) => (supabase as any).from("conferencias_estoque_itens").select("*, produtos(nome,codigo_barras)").in("conferencia_id", ids).order("id").range(start, end)),
      todasPaginas<EventoConferencia>((start, end) => (supabase as any).from("conferencias_estoque_eventos").select("*").in("conferencia_id", ids).order("id").range(start, end)),
    ]);
    itens.push(...rows);
    eventos.push(...actions);
  }
  return { conferencias, itens, eventos };
}