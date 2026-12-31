CREATE OR REPLACE FUNCTION public.conferencia_e_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND NOT COALESCE((auth.jwt()->>'is_anonymous')::boolean, false)
    AND EXISTS (
      SELECT 1
      FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role = 'admin'::public.app_role
    );
$$;

GRANT SELECT ON public.user_roles TO authenticated;
CREATE POLICY user_roles_select_own
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid());

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;

ALTER FUNCTION public.conferencia_inserir_evento(bigint, bigint, text, jsonb, jsonb, text, bigint, uuid) SECURITY INVOKER;
ALTER FUNCTION public.conferencia_iniciar(bigint) SECURITY INVOKER;
ALTER FUNCTION public.conferencia_marcar(bigint, bigint, boolean) SECURITY INVOKER;
ALTER FUNCTION public.conferencia_contagem(bigint, bigint, integer, text) SECURITY INVOKER;
ALTER FUNCTION public.conferencia_finalizar(bigint) SECURITY INVOKER;
ALTER FUNCTION public.conferencia_excluir(bigint) SECURITY INVOKER;
ALTER FUNCTION public.conferencia_registrar_evento(bigint, bigint, text, jsonb, jsonb, text, bigint, uuid) SECURITY INVOKER;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.conferencias_estoque TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.conferencias_estoque_itens TO authenticated;
GRANT SELECT, INSERT ON public.conferencias_estoque_eventos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.conferencias_estoque_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.conferencias_estoque_itens_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.conferencias_estoque_eventos_id_seq TO authenticated;

CREATE POLICY conferencias_estoque_admin_insert
ON public.conferencias_estoque FOR INSERT TO authenticated
WITH CHECK (public.conferencia_e_admin() AND status = 'em_andamento' AND snapshot_completo = true);
CREATE POLICY conferencias_estoque_admin_update
ON public.conferencias_estoque FOR UPDATE TO authenticated
USING (public.conferencia_e_admin() AND status = 'em_andamento')
WITH CHECK (public.conferencia_e_admin());
CREATE POLICY conferencias_estoque_admin_delete
ON public.conferencias_estoque FOR DELETE TO authenticated
USING (public.conferencia_e_admin() AND status = 'em_andamento');

CREATE POLICY conferencias_estoque_itens_admin_insert
ON public.conferencias_estoque_itens FOR INSERT TO authenticated
WITH CHECK (
  public.conferencia_e_admin()
  AND EXISTS (
    SELECT 1 FROM public.conferencias_estoque c
    WHERE c.id = conferencia_id AND c.status = 'em_andamento'
  )
);
CREATE POLICY conferencias_estoque_itens_admin_update
ON public.conferencias_estoque_itens FOR UPDATE TO authenticated
USING (
  public.conferencia_e_admin()
  AND EXISTS (
    SELECT 1 FROM public.conferencias_estoque c
    WHERE c.id = conferencia_id AND c.status = 'em_andamento'
  )
)
WITH CHECK (
  public.conferencia_e_admin()
  AND EXISTS (
    SELECT 1 FROM public.conferencias_estoque c
    WHERE c.id = conferencia_id AND c.status = 'em_andamento'
  )
);
CREATE POLICY conferencias_estoque_itens_admin_delete
ON public.conferencias_estoque_itens FOR DELETE TO authenticated
USING (
  public.conferencia_e_admin()
  AND EXISTS (
    SELECT 1 FROM public.conferencias_estoque c
    WHERE c.id = conferencia_id AND c.status = 'em_andamento'
  )
);

CREATE POLICY conferencias_estoque_eventos_admin_insert
ON public.conferencias_estoque_eventos FOR INSERT TO authenticated
WITH CHECK (
  public.conferencia_e_admin()
  AND EXISTS (
    SELECT 1 FROM public.conferencias_estoque c
    WHERE c.id = conferencia_id AND c.status = 'em_andamento'
  )
);