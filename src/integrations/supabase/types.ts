export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      abatimentos: {
        Row: {
          cliente_id: number
          criado_em: string
          id: number
          valor: number
        }
        ComputedFields: never
        Insert: {
          cliente_id: number
          criado_em?: string
          id?: number
          valor: number
        }
        Update: {
          cliente_id?: number
          criado_em?: string
          id?: number
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "abatimentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "abatimentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_kiosk"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          ativo: boolean
          criado_em: string
          email: string | null
          id: number
          mercadinho_id: number
          nome: string
          tax_id: string | null
          telefone: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          email?: string | null
          id?: number
          mercadinho_id: number
          nome: string
          tax_id?: string | null
          telefone: string
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          email?: string | null
          id?: number
          mercadinho_id?: number
          nome?: string
          tax_id?: string | null
          telefone?: string
        }
        Relationships: [
          {
            foreignKeyName: "clientes_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
        ]
      }
      codigos_tres: {
        Row: {
          codigo: string
          criado_em: string
          id: number
          usado: boolean
          usado_em: string | null
        }
        ComputedFields: never
        Insert: {
          codigo: string
          criado_em?: string
          id?: number
          usado?: boolean
          usado_em?: string | null
        }
        Update: {
          codigo?: string
          criado_em?: string
          id?: number
          usado?: boolean
          usado_em?: string | null
        }
        Relationships: []
      }
      compras: {
        Row: {
          cliente_id: number | null
          criado_em: string
          data_compra: string
          eh_visitante: boolean
          forma_pagamento: string
          id: number
          mercadinho_id: number
          mes_referencia: string
          paga: boolean
          paga_em: string | null
          tablet_id: number | null
          tipo_pagamento: string
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          cliente_id?: number | null
          criado_em?: string
          data_compra?: string
          eh_visitante?: boolean
          forma_pagamento: string
          id?: number
          mercadinho_id: number
          mes_referencia?: string
          paga?: boolean
          paga_em?: string | null
          tablet_id?: number | null
          tipo_pagamento?: string
          valor_total?: number
        }
        Update: {
          cliente_id?: number | null
          criado_em?: string
          data_compra?: string
          eh_visitante?: boolean
          forma_pagamento?: string
          id?: number
          mercadinho_id?: number
          mes_referencia?: string
          paga?: boolean
          paga_em?: string | null
          tablet_id?: number | null
          tipo_pagamento?: string
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "compras_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_kiosk"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_tablet_id_fkey"
            columns: ["tablet_id"]
            isOneToOne: false
            referencedRelation: "tablets"
            referencedColumns: ["id"]
          },
        ]
      }
      conferencias_estoque: {
        Row: {
          finalizado_em: string | null
          id: number
          iniciado_em: string
          mercadinho_id: number
          snapshot_completo: boolean
          status: string
          ultima_atualizacao_em: string
        }
        ComputedFields: never
        Insert: {
          finalizado_em?: string | null
          id?: number
          iniciado_em?: string
          mercadinho_id: number
          snapshot_completo?: boolean
          status?: string
          ultima_atualizacao_em?: string
        }
        Update: {
          finalizado_em?: string | null
          id?: number
          iniciado_em?: string
          mercadinho_id?: number
          snapshot_completo?: boolean
          status?: string
          ultima_atualizacao_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "conferencias_estoque_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
        ]
      }
      conferencias_estoque_eventos: {
        Row: {
          acao: string
          antes: Json | null
          chave_idempotencia: string | null
          conferencia_id: number
          depois: Json | null
          id: number
          operacao_id: number | null
          operacao_tipo: string | null
          produto_id: number | null
          registrado_em: string
          responsavel_id: string | null
          responsavel_nome: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          chave_idempotencia?: string | null
          conferencia_id: number
          depois?: Json | null
          id?: number
          operacao_id?: number | null
          operacao_tipo?: string | null
          produto_id?: number | null
          registrado_em?: string
          responsavel_id?: string | null
          responsavel_nome?: string | null
        }
        Update: {
          acao?: string
          antes?: Json | null
          chave_idempotencia?: string | null
          conferencia_id?: number
          depois?: Json | null
          id?: number
          operacao_id?: number | null
          operacao_tipo?: string | null
          produto_id?: number | null
          registrado_em?: string
          responsavel_id?: string | null
          responsavel_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conferencias_estoque_eventos_conferencia_id_fkey"
            columns: ["conferencia_id"]
            isOneToOne: false
            referencedRelation: "conferencias_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conferencias_estoque_eventos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      conferencias_estoque_itens: {
        Row: {
          codigo_historico: string | null
          conferencia_id: number
          conferido: boolean
          conferido_em: string
          diferenca: number | null
          id: number
          nome_historico: string | null
          observacao: string | null
          previsto: boolean | null
          produto_id: number
          quantidade_inicial: number | null
          quantidade_real: number | null
          quantidade_sistema: number | null
          registrado_em: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_historico?: string | null
          conferencia_id: number
          conferido?: boolean
          conferido_em?: string
          diferenca?: number | null
          id?: number
          nome_historico?: string | null
          observacao?: string | null
          previsto?: boolean | null
          produto_id: number
          quantidade_inicial?: number | null
          quantidade_real?: number | null
          quantidade_sistema?: number | null
          registrado_em?: string | null
        }
        Update: {
          codigo_historico?: string | null
          conferencia_id?: number
          conferido?: boolean
          conferido_em?: string
          diferenca?: number | null
          id?: number
          nome_historico?: string | null
          observacao?: string | null
          previsto?: boolean | null
          produto_id?: number
          quantidade_inicial?: number | null
          quantidade_real?: number | null
          quantidade_sistema?: number | null
          registrado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conferencias_estoque_itens_conferencia_id_fkey"
            columns: ["conferencia_id"]
            isOneToOne: false
            referencedRelation: "conferencias_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conferencias_estoque_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      config_cobranca: {
        Row: {
          atualizado_em: string
          corte_atual: string
          id: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          corte_atual: string
          id?: number
        }
        Update: {
          atualizado_em?: string
          corte_atual?: string
          id?: number
        }
        Relationships: []
      }
      config_inatividade: {
        Row: {
          ativo: boolean
          criado_em: string
          id: number
          tablet_id: number | null
          tempo_descanso_home_seg: number
          tempo_idle_home_seg: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          id?: number
          tablet_id?: number | null
          tempo_descanso_home_seg?: number
          tempo_idle_home_seg?: number
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          id?: number
          tablet_id?: number | null
          tempo_descanso_home_seg?: number
          tempo_idle_home_seg?: number
        }
        Relationships: [
          {
            foreignKeyName: "config_inatividade_tablet_id_fkey"
            columns: ["tablet_id"]
            isOneToOne: false
            referencedRelation: "tablets"
            referencedColumns: ["id"]
          },
        ]
      }
      config_pagamentos_mensais: {
        Row: {
          criado_em: string
          data_limite: string | null
          mes_referencia: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          data_limite?: string | null
          mes_referencia: string
        }
        Update: {
          criado_em?: string
          data_limite?: string | null
          mes_referencia?: string
        }
        Relationships: []
      }
      config_sistema: {
        Row: {
          ao_vivo_contador_br_metrica: string
          ao_vivo_contador_br_periodo: string
          ao_vivo_contador_sf_metrica: string
          ao_vivo_contador_sf_periodo: string
          bip_ativo: boolean
          bip_volume: number
          criado_em: string
          id: number
          notif_venda_popup_ativo: boolean
          notif_venda_som_ativo: boolean
          notif_venda_som_br: string
          notif_venda_som_sf: string
          notif_venda_som_volume: number
          pix_chave: string | null
          pix_qr_code_url: string | null
        }
        ComputedFields: never
        Insert: {
          ao_vivo_contador_br_metrica?: string
          ao_vivo_contador_br_periodo?: string
          ao_vivo_contador_sf_metrica?: string
          ao_vivo_contador_sf_periodo?: string
          bip_ativo?: boolean
          bip_volume?: number
          criado_em?: string
          id?: number
          notif_venda_popup_ativo?: boolean
          notif_venda_som_ativo?: boolean
          notif_venda_som_br?: string
          notif_venda_som_sf?: string
          notif_venda_som_volume?: number
          pix_chave?: string | null
          pix_qr_code_url?: string | null
        }
        Update: {
          ao_vivo_contador_br_metrica?: string
          ao_vivo_contador_br_periodo?: string
          ao_vivo_contador_sf_metrica?: string
          ao_vivo_contador_sf_periodo?: string
          bip_ativo?: boolean
          bip_volume?: number
          criado_em?: string
          id?: number
          notif_venda_popup_ativo?: boolean
          notif_venda_som_ativo?: boolean
          notif_venda_som_br?: string
          notif_venda_som_sf?: string
          notif_venda_som_volume?: number
          pix_chave?: string | null
          pix_qr_code_url?: string | null
        }
        Relationships: []
      }
      entradas_estoque: {
        Row: {
          criado_em: string
          id: number
          preco_compra_entrada: number
          preco_venda_sugerido: number
          produto_id: number
          quantidade_total: number
          rateio_bom_retiro: number
          rateio_central: number
          rateio_sao_francisco: number
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: number
          preco_compra_entrada: number
          preco_venda_sugerido: number
          produto_id: number
          quantidade_total: number
          rateio_bom_retiro?: number
          rateio_central?: number
          rateio_sao_francisco?: number
        }
        Update: {
          criado_em?: string
          id?: number
          preco_compra_entrada?: number
          preco_venda_sugerido?: number
          produto_id?: number
          quantidade_total?: number
          rateio_bom_retiro?: number
          rateio_central?: number
          rateio_sao_francisco?: number
        }
        Relationships: [
          {
            foreignKeyName: "entradas_estoque_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      estornos: {
        Row: {
          compra_id: number
          criado_em: string
          devolveu_estoque: boolean
          id: number
          item_compra_id: number | null
          motivo: string | null
          prateleira_id: number | null
          produto_id: number
          quantidade: number
          valor_estornado: number
        }
        ComputedFields: never
        Insert: {
          compra_id: number
          criado_em?: string
          devolveu_estoque?: boolean
          id?: number
          item_compra_id?: number | null
          motivo?: string | null
          prateleira_id?: number | null
          produto_id: number
          quantidade: number
          valor_estornado?: number
        }
        Update: {
          compra_id?: number
          criado_em?: string
          devolveu_estoque?: boolean
          id?: number
          item_compra_id?: number | null
          motivo?: string | null
          prateleira_id?: number | null
          produto_id?: number
          quantidade?: number
          valor_estornado?: number
        }
        Relationships: [
          {
            foreignKeyName: "estornos_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estornos_item_compra_id_fkey"
            columns: ["item_compra_id"]
            isOneToOne: false
            referencedRelation: "itens_compra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estornos_prateleira_id_fkey"
            columns: ["prateleira_id"]
            isOneToOne: false
            referencedRelation: "prateleiras_produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estornos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      itens_compra: {
        Row: {
          compra_id: number
          criado_em: string
          id: number
          lote_id: number | null
          prateleira_id: number | null
          produto_id: number
          quantidade: number
          valor_total: number
          valor_unitario: number
        }
        ComputedFields: never
        Insert: {
          compra_id: number
          criado_em?: string
          id?: number
          lote_id?: number | null
          prateleira_id?: number | null
          produto_id: number
          quantidade?: number
          valor_total?: number
          valor_unitario: number
        }
        Update: {
          compra_id?: number
          criado_em?: string
          id?: number
          lote_id?: number | null
          prateleira_id?: number | null
          produto_id?: number
          quantidade?: number
          valor_total?: number
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "itens_compra_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itens_compra_prateleira_id_fkey"
            columns: ["prateleira_id"]
            isOneToOne: false
            referencedRelation: "prateleiras_produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itens_compra_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes_produtos: {
        Row: {
          ativo: boolean
          criado_em: string
          id: number
          preco_compra_lote: number | null
          produto_id: number
          quantidade: number
          validade: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          id?: number
          preco_compra_lote?: number | null
          produto_id: number
          quantidade: number
          validade?: string | null
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          id?: number
          preco_compra_lote?: number | null
          produto_id?: number
          quantidade?: number
          validade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lotes_produtos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      mercadinhos: {
        Row: {
          badge_bg_color: string | null
          badge_text_color: string | null
          criado_em: string
          id: number
          nome: string
        }
        ComputedFields: never
        Insert: {
          badge_bg_color?: string | null
          badge_text_color?: string | null
          criado_em?: string
          id?: number
          nome: string
        }
        Update: {
          badge_bg_color?: string | null
          badge_text_color?: string | null
          criado_em?: string
          id?: number
          nome?: string
        }
        Relationships: []
      }
      pagamentos: {
        Row: {
          cancelado: boolean
          cancelado_em: string | null
          cancelado_por: number | null
          cliente_id: number
          criado_em: string | null
          criado_por: number | null
          forma_pagamento: string
          forma_pagamento_outro: string | null
          id: number
          mercadinho_id: number
          mes_referencia: string
          observacao: string | null
          observacao_cancelamento: string | null
          origem: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          cancelado?: boolean
          cancelado_em?: string | null
          cancelado_por?: number | null
          cliente_id: number
          criado_em?: string | null
          criado_por?: number | null
          forma_pagamento: string
          forma_pagamento_outro?: string | null
          id?: never
          mercadinho_id: number
          mes_referencia: string
          observacao?: string | null
          observacao_cancelamento?: string | null
          origem: string
          valor: number
        }
        Update: {
          cancelado?: boolean
          cancelado_em?: string | null
          cancelado_por?: number | null
          cliente_id?: number
          criado_em?: string | null
          criado_por?: number | null
          forma_pagamento?: string
          forma_pagamento_outro?: string | null
          id?: never
          mercadinho_id?: number
          mes_referencia?: string
          observacao?: string | null
          observacao_cancelamento?: string | null
          origem?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_kiosk"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
        ]
      }
      pins: {
        Row: {
          cliente_id: number
          criado_em: string
          id: number
          pin: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: number
          criado_em?: string
          id?: number
          pin: string
        }
        Update: {
          cliente_id?: number
          criado_em?: string
          id?: number
          pin?: string
        }
        Relationships: [
          {
            foreignKeyName: "pins_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pins_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_kiosk"
            referencedColumns: ["id"]
          },
        ]
      }
      prateleiras_produtos: {
        Row: {
          ativo: boolean
          atualizado_em: string
          criado_em: string
          id: number
          mercadinho_id: number
          preco_venda_prateleira: number
          produto_id: number
          quantidade_prateleira: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          atualizado_em?: string
          criado_em?: string
          id?: number
          mercadinho_id: number
          preco_venda_prateleira: number
          produto_id: number
          quantidade_prateleira?: number
        }
        Update: {
          ativo?: boolean
          atualizado_em?: string
          criado_em?: string
          id?: number
          mercadinho_id?: number
          preco_venda_prateleira?: number
          produto_id?: number
          quantidade_prateleira?: number
        }
        Relationships: [
          {
            foreignKeyName: "prateleiras_produtos_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prateleiras_produtos_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos: {
        Row: {
          alerta_estoque_baixo_ativo: boolean
          alerta_estoque_baixo_min: number
          ativo: boolean
          codigo_barras: string | null
          criado_em: string
          id: number
          nome: string
          preco_compra: number | null
          preco_venda: number
          quantidade_atual: number
        }
        ComputedFields: never
        Insert: {
          alerta_estoque_baixo_ativo?: boolean
          alerta_estoque_baixo_min?: number
          ativo?: boolean
          codigo_barras?: string | null
          criado_em?: string
          id?: number
          nome: string
          preco_compra?: number | null
          preco_venda: number
          quantidade_atual?: number
        }
        Update: {
          alerta_estoque_baixo_ativo?: boolean
          alerta_estoque_baixo_min?: number
          ativo?: boolean
          codigo_barras?: string | null
          criado_em?: string
          id?: number
          nome?: string
          preco_compra?: number | null
          preco_venda?: number
          quantidade_atual?: number
        }
        Relationships: []
      }
      promocoes: {
        Row: {
          ativa: boolean
          criado_em: string
          desconto_percentual: number
          id: number
          inicia_em: string
          nome: string
          produto_id: number | null
          termina_em: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          criado_em?: string
          desconto_percentual: number
          id?: number
          inicia_em: string
          nome: string
          produto_id?: number | null
          termina_em?: string | null
          tipo: string
        }
        Update: {
          ativa?: boolean
          criado_em?: string
          desconto_percentual?: number
          id?: number
          inicia_em?: string
          nome?: string
          produto_id?: number | null
          termina_em?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "promocoes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      reservas_checkout: {
        Row: {
          cancelada_em: string | null
          chave_idempotencia: string
          cliente_id: number | null
          confirmada_em: string | null
          criado_em: string
          expira_em: string
          forma_pagamento: string
          id: number
          mercadinho_id: number
          tablet_id: number | null
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          cancelada_em?: string | null
          chave_idempotencia: string
          cliente_id?: number | null
          confirmada_em?: string | null
          criado_em?: string
          expira_em?: string
          forma_pagamento: string
          id?: number
          mercadinho_id: number
          tablet_id?: number | null
          valor_total: number
        }
        Update: {
          cancelada_em?: string | null
          chave_idempotencia?: string
          cliente_id?: number | null
          confirmada_em?: string | null
          criado_em?: string
          expira_em?: string
          forma_pagamento?: string
          id?: number
          mercadinho_id?: number
          tablet_id?: number | null
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "reservas_checkout_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_checkout_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_kiosk"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_checkout_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_checkout_tablet_id_fkey"
            columns: ["tablet_id"]
            isOneToOne: false
            referencedRelation: "tablets"
            referencedColumns: ["id"]
          },
        ]
      }
      reservas_checkout_itens: {
        Row: {
          criado_em: string
          id: number
          prateleira_id: number
          quantidade: number
          reserva_id: number
          valor_total: number
          valor_unitario: number
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: number
          prateleira_id: number
          quantidade: number
          reserva_id: number
          valor_total: number
          valor_unitario: number
        }
        Update: {
          criado_em?: string
          id?: number
          prateleira_id?: number
          quantidade?: number
          reserva_id?: number
          valor_total?: number
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "reservas_checkout_itens_prateleira_id_fkey"
            columns: ["prateleira_id"]
            isOneToOne: false
            referencedRelation: "prateleiras_produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_checkout_itens_reserva_id_fkey"
            columns: ["reserva_id"]
            isOneToOne: false
            referencedRelation: "reservas_checkout"
            referencedColumns: ["id"]
          },
        ]
      }
      reservas_checkout_pagbank: {
        Row: {
          atualizado_em: string
          chave_idempotencia: string
          compra_id: number | null
          criado_em: string
          erro_mensagem: string | null
          id: number
          pagbank_order_id: string | null
          pagbank_qr_code_id: string | null
          pagbank_status: string | null
          payload_criacao: Json | null
          payload_ultimo_webhook: Json | null
          qr_code_base64_url: string | null
          qr_code_png_url: string | null
          qr_code_text: string | null
          reference_id: string
          reserva_id: number
          status: string
          valor_centavos: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          chave_idempotencia: string
          compra_id?: number | null
          criado_em?: string
          erro_mensagem?: string | null
          id?: never
          pagbank_order_id?: string | null
          pagbank_qr_code_id?: string | null
          pagbank_status?: string | null
          payload_criacao?: Json | null
          payload_ultimo_webhook?: Json | null
          qr_code_base64_url?: string | null
          qr_code_png_url?: string | null
          qr_code_text?: string | null
          reference_id: string
          reserva_id: number
          status?: string
          valor_centavos: number
        }
        Update: {
          atualizado_em?: string
          chave_idempotencia?: string
          compra_id?: number | null
          criado_em?: string
          erro_mensagem?: string | null
          id?: never
          pagbank_order_id?: string | null
          pagbank_qr_code_id?: string | null
          pagbank_status?: string | null
          payload_criacao?: Json | null
          payload_ultimo_webhook?: Json | null
          qr_code_base64_url?: string | null
          qr_code_png_url?: string | null
          qr_code_text?: string | null
          reference_id?: string
          reserva_id?: number
          status?: string
          valor_centavos?: number
        }
        Relationships: [
          {
            foreignKeyName: "reservas_checkout_pagbank_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_checkout_pagbank_reserva_id_fkey"
            columns: ["reserva_id"]
            isOneToOne: true
            referencedRelation: "reservas_checkout"
            referencedColumns: ["id"]
          },
        ]
      }
      retiradas: {
        Row: {
          criado_em: string
          descricao: string
          id: number
          motivo: string
          origem: string
          preco_compra_snapshot: number | null
          preco_venda_snapshot: number
          produto_id: number
          quantidade: number
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          descricao: string
          id?: number
          motivo: string
          origem: string
          preco_compra_snapshot?: number | null
          preco_venda_snapshot: number
          produto_id: number
          quantidade: number
        }
        Update: {
          criado_em?: string
          descricao?: string
          id?: number
          motivo?: string
          origem?: string
          preco_compra_snapshot?: number | null
          preco_venda_snapshot?: number
          produto_id?: number
          quantidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "retiradas_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      tablets: {
        Row: {
          ativo: boolean
          criado_em: string
          id: number
          mercadinho_id: number
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          id?: number
          mercadinho_id: number
          nome: string
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          id?: number
          mercadinho_id?: number
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "tablets_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
        ]
      }
      tela_descanso: {
        Row: {
          ativa: boolean
          cor_fundo: string | null
          criado_em: string
          id: number
          idle_seconds: number | null
          imagem_url: string | null
          subtitulo: string | null
          tablet_id: number | null
          titulo: string | null
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          cor_fundo?: string | null
          criado_em?: string
          id?: number
          idle_seconds?: number | null
          imagem_url?: string | null
          subtitulo?: string | null
          tablet_id?: number | null
          titulo?: string | null
        }
        Update: {
          ativa?: boolean
          cor_fundo?: string | null
          criado_em?: string
          id?: number
          idle_seconds?: number | null
          imagem_url?: string | null
          subtitulo?: string | null
          tablet_id?: number | null
          titulo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tela_descanso_tablet_id_fkey"
            columns: ["tablet_id"]
            isOneToOne: false
            referencedRelation: "tablets"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      clientes_kiosk: {
        Row: {
          ativo: boolean | null
          id: number | null
          mercadinho_id: number | null
          nome: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          id?: number | null
          mercadinho_id?: number | null
          nome?: string | null
        }
        Update: {
          ativo?: boolean | null
          id?: number | null
          mercadinho_id?: number | null
          nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_mercadinho_id_fkey"
            columns: ["mercadinho_id"]
            isOneToOne: false
            referencedRelation: "mercadinhos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_estornar_compra: {
        Args: {
          p_compra_id: number
          p_devolver_estoque: boolean
          p_motivo?: string
        }
        Returns: Json
      }
      admin_estornar_item: {
        Args: {
          p_devolver_estoque: boolean
          p_item_compra_id: number
          p_motivo?: string
          p_prateleira_id?: number
        }
        Returns: Json
      }
      admin_listar_clientes_debitos: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_listar_clientes_debitos_v3: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_marcar_atrasadas_pagas: {
        Args: { p_cliente_id: number }
        Returns: Json
      }
      admin_marcar_pago_mes: {
        Args: { p_cliente_id: number; p_mes_referencia: string }
        Returns: Json
      }
      cliente_caderneta_v2: { Args: { p_cliente_id: number }; Returns: Json }
      cliente_caderneta_v3: { Args: { p_cliente_id: number }; Returns: Json }
      cliente_extrato_periodo: {
        Args: {
          p_cliente_id: number
          p_data_fim: string
          p_data_inicio: string
        }
        Returns: Json
      }
      cliente_historico: { Args: { p_cliente_id: number }; Returns: Json }
      cliente_historico_completo: {
        Args: { p_cliente_id: number; p_limit?: number; p_offset?: number }
        Returns: Json
      }
      cliente_historico_mensal: {
        Args: { p_cliente_id: number; p_mes: string }
        Returns: Json
      }
      conferencia_contagem: {
        Args: {
          p_conferencia_id: number
          p_observacao?: string
          p_produto_id: number
          p_quantidade_real: number
        }
        Returns: Json
      }
      conferencia_e_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      conferencia_excluir: {
        Args: { p_conferencia_id: number }
        Returns: boolean
      }
      conferencia_finalizar: {
        Args: { p_conferencia_id: number }
        Returns: Json
      }
      conferencia_iniciar: { Args: { p_mercadinho_id: number }; Returns: Json }
      conferencia_inserir_evento: {
        Args: {
          p_acao: string
          p_antes: Json
          p_chave_idempotencia?: string
          p_conferencia_id: number
          p_depois: Json
          p_operacao_id?: number
          p_operacao_tipo?: string
          p_produto_id: number
        }
        Returns: number
      }
      conferencia_marcar: {
        Args: {
          p_conferencia_id: number
          p_conferido: boolean
          p_produto_id: number
        }
        Returns: Json
      }
      conferencia_registrar_evento: {
        Args: {
          p_acao: string
          p_antes?: Json
          p_chave_idempotencia?: string
          p_conferencia_id: number
          p_depois?: Json
          p_operacao_id?: number
          p_operacao_tipo?: string
          p_produto_id: number
        }
        Returns: number
      }
      criar_compra_kiosk: { Args: { payload: Json }; Returns: Json }
      criar_reserva_checkout_pix: { Args: { payload: Json }; Returns: Json }
      finalizar_venda_pix_pagbank: { Args: { payload: Json }; Returns: Json }
      get_corte_atual: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      pin_create: {
        Args: { p_cliente_id: number; p_pin: string }
        Returns: undefined
      }
      pin_has_any: { Args: { p_cliente_id: number }; Returns: boolean }
      pin_validate: {
        Args: { p_cliente_id: number; p_pin: string }
        Returns: boolean
      }
      prateleira_total_disponivel: {
        Args: { p_mercadinho_id: number; p_produto_id: number }
        Returns: number
      }
      registrar_pagamento_v3: {
        Args: {
          p_cliente_id: number
          p_forma_pagamento: string
          p_forma_pagamento_outro?: string
          p_mes_referencia: string
          p_observacao?: string
          p_valor: number
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
