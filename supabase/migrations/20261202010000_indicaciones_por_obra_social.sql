-- Indicaciones por obra social (decisión de Juan del 1 de diciembre de 2026; plan de ejecución
-- docs/plans/implementacion-decisiones-20261201.md, lote 4, y fundamento en su sección 6.11).
--
-- Una pregunta de opciones puede llevar `optionNotes`: grupos «texto + opciones a las que aplica».
-- Una opción puede estar en varios grupos (por ejemplo, la credencial y además el token). El paciente
-- ve sólo los grupos de la obra social que tiene cargada, no la lista de todas.
--
-- Cambios, todos aditivos:
-- 1. `private.booking_intake_schema_valid` acepta `optionNotes` sólo en preguntas de opciones, con
--    límites: hasta 12 grupos; cada texto de 1 a 1000 caracteres; de 1 a 40 opciones por grupo, sin
--    repetir y todas existentes en la pregunta. Todo lo que ya era válido lo sigue siendo.
-- 2. `private.patient_booking_schema` quita `optionNotes` del formulario combinado que ve el paciente
--    al reservar: en una reserva conjunta las opciones se recortan, y un grupo que nombrara una opción
--    recortada dejaría el formulario inválido y la reserva fallaría. El paciente no las necesita para
--    reservar; se leen aparte (3).
-- 3. `public.appointment_insurance_instructions(turno)`: los grupos que aplican a la obra social
--    ACTUAL del paciente (`patients.insurance`, que el personal también corrige desde la ficha), según
--    el formulario ACTUAL de cada profesional del turno. Sólo la ejecuta el servidor de la app
--    (`service_role`), después de comprobar el acceso al turno.
begin;

create or replace function private.booking_intake_schema_valid(p_schema jsonb)
returns boolean language plpgsql immutable set search_path = pg_catalog as $$
declare f jsonb; opt jsonb; note jsonb; ids text[] := '{}';
begin
  if jsonb_typeof(p_schema) is distinct from 'array' or octet_length(p_schema::text) > 16384 then return false; end if;
  if jsonb_array_length(p_schema) > 24 then return false; end if;
  for f in select value from jsonb_array_elements(p_schema) loop
    if jsonb_typeof(f) is distinct from 'object' then return false; end if;
    if exists (select 1 from jsonb_object_keys(f) k where k not in ('id','label','kind','required','help','maxLength','options','optionNotes')) then return false; end if;
    if not coalesce(f->>'id' ~ '^[a-z][a-z0-9_]{0,47}$',false) or f->>'id' in ('constructor','prototype') or f->>'id' = any(ids) then return false; end if;
    ids := array_append(ids,f->>'id');
    if jsonb_typeof(f->'label') is distinct from 'string' or length(trim(f->>'label')) = 0 or length(f->>'label') > 120 then return false; end if;
    if not coalesce(f->>'kind' in ('text','textarea','boolean','choice'),false) or jsonb_typeof(f->'required') is distinct from 'boolean' then return false; end if;
    if f ? 'help' and (jsonb_typeof(f->'help') is distinct from 'string' or length(f->>'help') > 300) then return false; end if;
    if f->>'kind' in ('text','textarea') then
      if not coalesce(f->>'maxLength' ~ '^[0-9]+$',false) then return false; end if;
      if (f->>'maxLength')::numeric < 1 or (f->>'maxLength')::numeric > 2000 then return false; end if;
    elsif f ? 'maxLength' then return false;
    end if;
    if f->>'kind' = 'choice' then
      if jsonb_typeof(f->'options') is distinct from 'array' then return false; end if;
      if jsonb_array_length(f->'options') < 1 or jsonb_array_length(f->'options') > 40 then return false; end if;
      for opt in select value from jsonb_array_elements(f->'options') loop
        if jsonb_typeof(opt) is distinct from 'string' or length(trim(opt #>> '{}')) = 0 or length(opt #>> '{}') > 120 then return false; end if;
      end loop;
      if (select count(distinct value) from jsonb_array_elements(f->'options')) <> jsonb_array_length(f->'options') then return false; end if;
      if f ? 'optionNotes' then
        if jsonb_typeof(f->'optionNotes') is distinct from 'array' then return false; end if;
        if jsonb_array_length(f->'optionNotes') < 1 or jsonb_array_length(f->'optionNotes') > 12 then return false; end if;
        for note in select value from jsonb_array_elements(f->'optionNotes') loop
          if jsonb_typeof(note) is distinct from 'object' then return false; end if;
          if exists (select 1 from jsonb_object_keys(note) k where k not in ('text','options')) then return false; end if;
          if jsonb_typeof(note->'text') is distinct from 'string' or length(trim(note->>'text')) = 0 or length(note->>'text') > 1000 then return false; end if;
          if jsonb_typeof(note->'options') is distinct from 'array' then return false; end if;
          if jsonb_array_length(note->'options') < 1 or jsonb_array_length(note->'options') > 40 then return false; end if;
          if exists (select 1 from jsonb_array_elements(note->'options') o
                     where jsonb_typeof(o) is distinct from 'string' or not (f->'options') @> jsonb_build_array(o)) then return false; end if;
          if (select count(distinct value) from jsonb_array_elements(note->'options')) <> jsonb_array_length(note->'options') then return false; end if;
        end loop;
      end if;
    elsif f ? 'options' or f ? 'optionNotes' then return false;
    end if;
  end loop;
  return true;
end $$;

create or replace function private.patient_booking_schema(p_business_id uuid,p_professionals uuid[],p_fallback jsonb default '[]')
returns jsonb language plpgsql stable set search_path=pg_catalog as $$
declare result jsonb:=p_fallback; row record; f jsonb; prior jsonb; index_found integer; target text; choices jsonb;
begin
 for row in select p.id,p.name,forms.fields from public.professionals p join public.professional_booking_forms forms on forms.professional_id=p.id and forms.business_id=p.business_id
  where p.business_id=p_business_id and p.id=any(p_professionals) and p.is_active and p.is_public order by p.id loop
  for f in select value from jsonb_array_elements(row.fields) loop
   -- Las indicaciones por opción no viajan al formulario combinado (ver el encabezado, punto 2).
   f:=f-'optionNotes';
   target:=f->>'patientField';
   f:=jsonb_set(f,'{id}',to_jsonb(case when target is not null and target<>'custom' then 'profile_'||target else 'prof_'||md5(row.id::text||':'||(f->>'id')) end));
   select (ordinality-1)::integer,value into index_found,prior from jsonb_array_elements(result) with ordinality where value->>'id'=f->>'id';
   if found then
    if prior->>'patientField' is distinct from target then raise exception 'BOOKING_INTAKE_SCHEMA_INVALID'; end if;
    f:=jsonb_set(f,'{required}',to_jsonb((f->>'required')::boolean or (prior->>'required')::boolean));
    if f->>'kind'='choice' and prior->>'kind'='choice' then
     select coalesce(jsonb_agg(value),'[]') into choices from jsonb_array_elements(f->'options') where (prior->'options') @> jsonb_build_array(value);
     if jsonb_array_length(choices)=0 then raise exception 'BOOKING_PROFILE_OPTIONS_CONFLICT'; end if;
     f:=jsonb_set(f,'{options}',choices);
    elsif f->>'kind'<>prior->>'kind' then
     if f->>'kind'='choice' or prior->>'kind'='choice' then raise exception 'BOOKING_PROFILE_OPTIONS_CONFLICT'; end if;
     f:=(f-'options')||jsonb_build_object('kind','textarea','maxLength',least(coalesce((f->>'maxLength')::integer,2000),coalesce((prior->>'maxLength')::integer,2000)));
    elsif f->>'kind' in ('text','textarea') then
     f:=jsonb_set(f,'{maxLength}',to_jsonb(least((f->>'maxLength')::integer,(prior->>'maxLength')::integer)));
    end if;
    result:=jsonb_set(result,array[index_found::text],f);
   else result:=result||jsonb_build_array(f);
   end if;
  end loop;
 end loop;
 -- También las de la integración de respaldo: el formulario combinado nunca las lleva.
 select coalesce(jsonb_agg(value-'optionNotes' order by ordinality),'[]') into result from jsonb_array_elements(result) with ordinality;
 if not private.booking_patient_schema_valid(result) then raise exception 'BOOKING_INTAKE_SCHEMA_INVALID'; end if;
 return result;
end $$;

-- Como toda función con privilegios del proyecto, busca las tablas temporales al final
-- (prueba security_definer_resolution.sql).
create or replace function public.appointment_insurance_instructions(p_appointment_id uuid)
returns jsonb language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  v_insurance text;
  v_label text;
  v_notes jsonb := '[]'::jsonb;
  v_form record;
  v_field jsonb;
  v_note jsonb;
begin
  select nullif(trim(p.insurance), '') into v_insurance
  from public.appointments a
  join public.patients p on p.id = a.patient_id and p.business_id = a.business_id
  where a.id = p_appointment_id;
  if v_insurance is null then
    return jsonb_build_object('insurance', null, 'notes', '[]'::jsonb);
  end if;
  -- Cada profesional del turno, en su orden; las indicaciones repetidas entre profesionales van una vez.
  for v_form in
    select forms.fields
    from public.appointment_professionals ap
    join public.appointments a on a.id = ap.appointment_id and a.business_id = ap.business_id
    join public.professional_booking_forms forms on forms.professional_id = ap.professional_id and forms.business_id = ap.business_id
    where ap.appointment_id = p_appointment_id
    order by ap.position, ap.professional_id
  loop
    for v_field in select value from jsonb_array_elements(v_form.fields) loop
      if v_field->>'patientField' is distinct from 'insurance' or v_field->>'kind' is distinct from 'choice' or not v_field ? 'optionNotes' then
        continue;
      end if;
      for v_note in select value from jsonb_array_elements(v_field->'optionNotes') loop
        if exists (select 1 from jsonb_array_elements_text(v_note->'options') o where lower(trim(o)) = lower(v_insurance)) then
          if v_label is null then
            select o into v_label from jsonb_array_elements_text(v_note->'options') o where lower(trim(o)) = lower(v_insurance) limit 1;
          end if;
          if not v_notes @> jsonb_build_array(trim(v_note->>'text')) then
            v_notes := v_notes || jsonb_build_array(trim(v_note->>'text'));
          end if;
        end if;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('insurance', coalesce(v_label, v_insurance), 'notes', v_notes);
end $$;

revoke all on function public.appointment_insurance_instructions(uuid) from public, anon, authenticated, service_role;
grant execute on function public.appointment_insurance_instructions(uuid) to service_role;

commit;
