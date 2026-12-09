-- Prueba de políticas RLS en un PostgreSQL local.
-- Simula lo mínimo de Supabase (roles y auth.uid) y ejecuta las migraciones 0001 y 0002.
-- Uso: ver docs/SETUP.md ("Probar la seguridad en local").

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;

\ir ../migrations/0001_schema.sql
\ir ../migrations/0002_rls.sql
\ir ../seed.sql

create schema t;
create table t.results (name text, expected text, got text, pass boolean);

create function t.run(r text, sub uuid, q text) returns text language plpgsql as $$
declare n bigint;
begin
  execute format('set local role %I', r);
  perform set_config('request.jwt.claim.sub', coalesce(sub::text, ''), true);
  begin
    execute q;
    get diagnostics n = row_count;
    reset role;
    return 'ok:' || n;
  exception when others then
    reset role;
    return 'ERR:' || sqlstate;
  end;
end $$;

create function t.check(name text, expected text, got text) returns void language sql as
  $$ insert into t.results values (name, expected, got, expected = got) $$;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@test'),
  ('00000000-0000-0000-0000-0000000000e1', 'editor@test'),
  ('00000000-0000-0000-0000-0000000000f1', 'nadie@test');
insert into public.administrators (user_id, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin'),
  ('00000000-0000-0000-0000-0000000000e1', 'editor');

-- Visitante
select t.check('visitante no ve borradores', 'ok:0', t.run('anon', null, 'select * from establishments'));
select t.check('visitante ve categorias activas', 'ok:4', t.run('anon', null, 'select * from categories'));
select t.check('visitante no puede insertar', 'ERR:42501', t.run('anon', null, $$insert into establishments (slug,name) values ('x','X')$$));
select t.check('visitante no lee notas', 'ERR:42501', t.run('anon', null, 'select * from verification_notes'));
select t.check('visitante no lee administradores', 'ERR:42501', t.run('anon', null, 'select * from administrators'));

-- Usuario autenticado sin rol
select t.check('sin rol no ve borradores', 'ok:0', t.run('authenticated', '00000000-0000-0000-0000-0000000000f1', 'select * from establishments'));
select t.check('sin rol no inserta', 'ERR:42501', t.run('authenticated', '00000000-0000-0000-0000-0000000000f1', $$insert into establishments (slug,name) values ('x','X')$$));
select t.check('sin rol no lee notas', 'ok:0', t.run('authenticated', '00000000-0000-0000-0000-0000000000f1', 'select * from verification_notes'));

-- Editor
select t.check('editor ve los 7 borradores', 'ok:7', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', 'select * from establishments'));
select t.check('editor lee notas', 'ok:7', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', 'select * from verification_notes'));
select t.check('editor no puede eliminar', 'ok:0', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$delete from establishments where slug='padior-coffee'$$));
select t.check('editor no crea categorias', 'ERR:42501', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$insert into categories (slug,icon,color) values ('z','i','#112233')$$));
select t.check('editor no se hace admin', 'ERR:42501', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$insert into administrators (user_id,role) values ('00000000-0000-0000-0000-0000000000f1','admin')$$));

-- Reglas de publicación
select t.check('no publica sin requisitos', 'ERR:23514', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$update establishments set publication_status='published' where slug='brujula-cafeteria'$$));
select t.check('coordenadas incompletas rechazadas', 'ERR:23514', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$update establishments set latitude=-16.5 where slug='brujula-cafeteria'$$));
select t.check('latitud fuera de rango rechazada', 'ERR:23514', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$update establishments set latitude=95, longitude=-68 where slug='brujula-cafeteria'$$));

-- Registro de PRUEBA (ficticio) para verificar el flujo completo; no forma parte del seed
select t.check('editor completa un registro de prueba', 'ok:1', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1',
  $$update establishments set category_id=(select id from categories where slug='cafeterias-pastelerias'), latitude=-16.5, longitude=-68.1, verification_status='verified' where slug='brujula-cafeteria'$$));
select t.check('editor agrega descripcion ES', 'ok:1', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1',
  $$insert into establishment_translations (establishment_id, locale, description) select id,'es','prueba' from establishments where slug='brujula-cafeteria'$$));
select t.check('publicar sin descripcion EN falla', 'ERR:23514', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$update establishments set publication_status='published' where slug='brujula-cafeteria'$$));
select t.check('editor agrega descripcion EN', 'ok:1', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1',
  $$insert into establishment_translations (establishment_id, locale, description) select id,'en','test' from establishments where slug='brujula-cafeteria'$$));
select t.check('publica con requisitos completos', 'ok:1', t.run('authenticated', '00000000-0000-0000-0000-0000000000e1', $$update establishments set publication_status='published' where slug='brujula-cafeteria'$$));

-- Visitante tras publicar
select t.check('visitante ve solo el publicado', 'ok:1', t.run('anon', null, 'select * from establishments'));
select t.check('visitante ve su traduccion', 'ok:2', t.run('anon', null, 'select * from establishment_translations'));
select t.check('visitante no ve traducciones de borradores', 'ok:0', t.run('anon', null, $$select * from establishment_translations where establishment_id in (select id from establishments where publication_status<>'published')$$));

-- Admin
select t.check('admin elimina', 'ok:1', t.run('authenticated', '00000000-0000-0000-0000-0000000000a1', $$delete from establishments where slug='padior-coffee'$$));
select t.check('admin crea categoria', 'ok:1', t.run('authenticated', '00000000-0000-0000-0000-0000000000a1', $$insert into categories (slug,icon,color) values ('z','i','#112233')$$));
select t.check('admin lee administradores', 'ok:2', t.run('authenticated', '00000000-0000-0000-0000-0000000000a1', 'select * from administrators'));

\echo
select pass, name, expected, got from t.results order by pass, name;
select count(*) filter (where pass) as aprobadas, count(*) filter (where not pass) as fallidas from t.results;
