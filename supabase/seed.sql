-- TURISMAP · datos iniciales
-- Solo se cargan datos CONFIRMADOS por el propietario. No se inventan
-- direcciones, coordenadas, horarios, teléfonos ni fotografías.

-- Ciudades: centros aproximados para encuadrar el mapa (ajustables desde el panel)
insert into public.cities (slug, name, center_lat, center_lng, default_zoom) values
  ('la-paz', 'La Paz', -16.4950, -68.1330, 13),
  ('el-alto', 'El Alto', -16.5050, -68.1630, 13);

-- Categorías (iconos y colores según el diseño aprobado)
with c as (
  insert into public.categories (slug, icon, color, sort_order) values
    ('restaurantes-pizzerias', 'utensils', '#9E1F3C', 1),
    ('cafeterias-pastelerias', 'coffee', '#7A5217', 2),
    ('bares-cocteleria', 'wine', '#6B2D6B', 3),
    ('experiencias-bolivianas', 'andean-diamond', '#1F6B52', 4)
  returning id, slug
)
insert into public.category_translations (category_id, locale, name)
select id, 'es', case slug
  when 'restaurantes-pizzerias' then 'Restaurantes y pizzerías'
  when 'cafeterias-pastelerias' then 'Cafeterías y pastelerías'
  when 'bares-cocteleria' then 'Bares y coctelería'
  else 'Experiencias bolivianas' end from c
union all
select id, 'en', case slug
  when 'restaurantes-pizzerias' then 'Restaurants & pizzerias'
  when 'cafeterias-pastelerias' then 'Cafés & pastry shops'
  when 'bares-cocteleria' then 'Bars & cocktails'
  else 'Bolivian experiences' end from c;

-- Establecimientos: solo nombre; todo lo demás queda pendiente de validación.
-- La categoría no se asigna hasta que el propietario la confirme (decisión D1).
with e as (
  insert into public.establishments (slug, name) values
    ('restaurante-qinaya', 'Restaurante Qinaya'),
    ('qinaya-pasteleria', 'Qinaya Pastelería'),
    ('brujula-cafeteria', 'Brújula Cafetería'),
    ('apartamento-b', 'Apartamento B'),
    ('pizzeria-bella-ciao', 'Pizzería Bella Ciao'),
    ('origen-y-altura', 'Origen y Altura'),
    ('padior-coffee', 'PADIOR Coffee')
  returning id, slug
)
insert into public.verification_notes (establishment_id, note)
select id, case slug
  when 'restaurante-qinaya' then 'Confirmar si es el mismo establecimiento que Qinaya Pastelería o uno distinto.'
  when 'qinaya-pasteleria' then 'Confirmar ubicación exacta dentro de la Estación Central de la Línea Roja.'
  when 'origen-y-altura' then 'Confirmar ubicación exacta de la casa blanca y azul.'
  when 'padior-coffee' then 'Confirmar si la dirección correcta es Melchor Jiménez 844 u 872.'
  else 'Pendiente de datos: categoría, ubicación, horarios, contacto, fotos y descripciones.' end
from e;
