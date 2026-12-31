import { describe, expect, test } from "bun:test";
import { limitesPeriodo, naoRegistrado, resumoConferencia, resumoPeriodo, type ConferenciaHistorica, type ItemHistoricoConferencia, type EventoConferencia } from "../../src/lib/conferencias";

const conf = (id = 1, snapshot_completo = true, mercadinho_id = 1): ConferenciaHistorica => ({ id, snapshot_completo, mercadinho_id, status: "finalizada", iniciado_em: "2026-11-30T10:00:00Z", ultima_atualizacao_em: "2026-11-30T11:00:00Z", finalizado_em: "2026-11-30T11:00:00Z" });
const item = (produto_id: number, extra: Partial<ItemHistoricoConferencia> = {}): ItemHistoricoConferencia => ({ id: produto_id, produto_id, conferencia_id: 1, previsto: true, conferido: false, conferido_em: null, quantidade_sistema: null, quantidade_real: null, diferenca: null, observacao: null, registrado_em: null, ...extra });
const evento = (acao: string, extra: Partial<EventoConferencia> = {}): EventoConferencia => ({ id: 1, conferencia_id: 1, produto_id: 1, acao, antes: null, depois: null, registrado_em: "2026-11-30T10:30:00Z", responsavel_id: "admin-test", responsavel_nome: "Admin de teste", ...extra });

describe("Relatórios de conferências", () => {
  test("histórico sem snapshot não inventa previstos, pendentes, faltas ou sobras", () => {
    const r = resumoConferencia(conf(1, false), [item(1, { conferido: true })], []);
    expect(r.previstos).toBeNull(); expect(r.pendentes).toBeNull(); expect(r.faltas).toBeNull(); expect(r.sobras).toBeNull(); expect(r.divergentes).toBeNull(); expect(r.conferidos).toBe(1);
  });
  test("informação ausente é Não registrado, mas quantidade zero permanece zero", () => {
    expect(naoRegistrado(null)).toBe("Não registrado"); expect(naoRegistrado(undefined)).toBe("Não registrado"); expect(naoRegistrado(0)).toBe("0");
  });
  test("contagem sem diferença registrada não presume ausência de divergência", () => {
    const rows = [item(1, { quantidade_real: 5, diferenca: null })];
    const r = resumoConferencia(conf(), rows, []);
    expect(r.divergentes).toBeNull(); expect(r.faltas).toBeNull(); expect(r.sobras).toBeNull();
    expect(resumoPeriodo([conf()], rows, []).faltas).toBeNull();
  });
  test("faltas e sobras não se anulam", () => {
    const r = resumoConferencia(conf(), [item(1, { quantidade_sistema: 10, quantidade_real: 5, diferenca: -5 }), item(2, { quantidade_sistema: 10, quantidade_real: 15, diferenca: 5 })], []);
    expect(r.faltas).toBe(5); expect(r.sobras).toBe(5); expect(r.divergentes).toBe(2);
  });
  test("cobertura usa apenas produtos previstos e preserva finalização com pendências", () => {
    const r = resumoConferencia(conf(), [item(1, { conferido: true }), item(2), item(3, { previsto: false, conferido: true })], []);
    expect(r.previstos).toBe(2); expect(r.pendentes).toBe(1); expect(r.cobertura).toBe(50); expect(r.conferidos).toBe(2);
  });
  test("a referência da contagem não é recalculada com quantidade inicial", () => {
    const r = resumoConferencia(conf(), [item(1, { quantidade_inicial: 10, quantidade_sistema: 7, quantidade_real: 7, diferenca: 0 })], []);
    expect(r.divergentes).toBe(0); expect(r.faltas).toBe(0); expect(r.sobras).toBe(0);
  });
  test("recorrência exige mais de uma conferência e separa mercadinhos", () => {
    const rows = [item(1, { quantidade_real: 1, diferenca: -1 }), item(1, { conferencia_id: 2, quantidade_real: 1, diferenca: -1 }), item(2, { conferencia_id: 3, quantidade_real: 1, diferenca: -1 }), item(2, { conferencia_id: 4, quantidade_real: 1, diferenca: -1 })];
    const r = resumoPeriodo([conf(1), conf(2), conf(3, true, 1), conf(4, true, 2)], rows, []);
    expect(r.recorrencias.length).toBe(1); expect(r.recorrencias[0].produto_id).toBe(1); expect(r.recorrencias[0].conferencias.size).toBe(2);
  });
  test("ações do período exigem vínculo explícito com as conferências selecionadas", () => {
    const r = resumoPeriodo([conf()], [], [evento("entrada"), evento("retirada"), evento("entrada", { conferencia_id: 99 }), evento("edicao")]);
    expect(r.entradas.length).toBe(1); expect(r.retiradas.length).toBe(1);
  });
  test("cobertura do período não usa conferências antigas sem snapshot", () => {
    const r = resumoPeriodo([conf(), conf(2, false)], [item(1, { conferido: true }), item(2), item(3, { conferencia_id: 2, conferido: true })], []);
    expect(r.cobertura).toBe(50); expect(r.conferenciasComSnapshot).toBe(1);
  });
  test("período inclusivo é calculado no horário de Brasília", () => {
    expect(limitesPeriodo("2026-11-30", "2026-11-30")).toEqual({ inicio: "2026-11-30T00:00:00-03:00", fim: "2026-11-30T23:59:59.999999-03:00" });
    expect(limitesPeriodo("", "")).toEqual({ inicio: null, fim: null });
  });
  test("período invertido ou data inexistente é rejeitado", () => {
    expect(() => limitesPeriodo("2026-12-01", "2026-11-01")).toThrow();
    expect(() => limitesPeriodo("2026-02-30", "2026-03-01")).toThrow();
  });
});