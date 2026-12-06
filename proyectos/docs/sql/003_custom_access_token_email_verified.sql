-- Supabase Auth Custom Access Token Hook
-- Deriva email_verified exclusivamente de auth.users.email_confirmed_at.
-- No utiliza raw_user_meta_data / user_metadata, porque el usuario puede editarlo.

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path = pg_catalog
AS $$
DECLARE
    claims jsonb := COALESCE(event -> 'claims', '{}'::jsonb);
    correo_verificado boolean := false;
BEGIN
    SELECT usuario_auth.email_confirmed_at IS NOT NULL
      INTO correo_verificado
      FROM auth.users AS usuario_auth
     WHERE usuario_auth.id = (event ->> 'user_id')::uuid;

    claims := jsonb_set(
        claims,
        '{email_verified}',
        to_jsonb(COALESCE(correo_verificado, false)),
        true
    );

    RETURN jsonb_build_object('claims', claims);
END;
$$;

-- Supabase Auth ejecuta el hook como supabase_auth_admin.
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT USAGE ON SCHEMA auth TO supabase_auth_admin;
GRANT SELECT ON TABLE auth.users TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;

-- La función no debe poder invocarse desde los roles de la API pública.
REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC, anon, authenticated;
