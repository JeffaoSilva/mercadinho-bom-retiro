DROP POLICY user_roles_select_own ON public.user_roles;
CREATE POLICY user_roles_select_own
ON public.user_roles FOR SELECT TO authenticated
USING (
  user_id = (SELECT auth.uid())
  AND (SELECT (auth.jwt()->>'is_anonymous')::boolean) IS FALSE
);