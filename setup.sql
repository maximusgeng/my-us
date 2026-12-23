begin;
create schema if not exists our_private;
revoke all on schema our_private from public, anon, authenticated;
create table if not exists our_private.pair (
 id boolean primary key default true check(id), a uuid unique not null, b uuid,
 first_name text, second_name text, since date, invite text default replace(gen_random_uuid()::text,'-',''), cover text, version uuid default gen_random_uuid()
);
create table if not exists our_private.notes (
 id uuid primary key default gen_random_uuid(), owner uuid not null, kind text not null,
 day date not null, body text not null, photo text, lat float, lng float, done boolean default false, created timestamptz default now()
);
create unique index if not exists one_answer on our_private.notes(owner,day) where kind='answer';
create table if not exists our_private.rooms (
 a uuid primary key,b uuid unique, first_name text,second_name text,since date not null,invite text unique,expires timestamptz,cover text,version uuid default gen_random_uuid(),check(a<>b)
);
insert into our_private.rooms(a,b,first_name,second_name,since,cover,version)
select a,b,first_name,second_name,since,cover,version from our_private.pair on conflict do nothing;
create table if not exists our_private.tries(uid uuid primary key,at_time timestamptz,n int);
alter table our_private.rooms enable row level security;
alter table our_private.notes enable row level security;
alter table our_private.pair enable row level security;
alter table our_private.tries enable row level security;
create index if not exists notes_owner on our_private.notes(owner,created desc);
alter table our_private.rooms add column if not exists pet jsonb not null default '{}';
create table if not exists our_private.pet_keys(
 member uuid primary key, token uuid unique not null default gen_random_uuid()
);
alter table our_private.pet_keys enable row level security;
create or replace function our_private.pet_xp(p jsonb) returns bigint
language sql immutable set search_path='' as $$
 select coalesce((p->>'xp')::bigint,10*n*(n+1)+(c%10)*2*(n+1))
 from (select c,c/10 as n from (select coalesce((p->>'count')::bigint,0) c) s) t
$$;
create or replace function public.pet_snapshot(ticket uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('name',pet->>'name','xp',our_private.pet_xp(pet),
  'feed',pet->>'feed','pat',pet->>'pat','play',pet->>'play','wear',pet->>'wear')
 from our_private.pet_keys k join our_private.rooms r on k.member in(r.a,r.b)
 where k.token=ticket
$$;
revoke all on function public.pet_snapshot(uuid) from public,authenticated;
grant execute on function public.pet_snapshot(uuid) to anon;
create or replace function public.our_app(op text, p jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); r our_private.rooms; d date:=(p->>'day')::date;
 k text:=p->>'kind'; t text:=trim(p->>'body'); img text:=p->>'photo'; ident uuid:=(p->>'id')::uuid;
 attempts int; candidate text; stamp text; gain integer; ticket uuid;
begin
 if u is null then raise exception 'login'; end if;
 if op in ('join','create','renew') then
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 end if;
 select * into r from our_private.rooms where a=u or b=u;
 if r.a is null then
  if op in ('create','join') and coalesce(length(t),0) not between 1 and 32 then raise exception 'fields'; end if;
  if op='create' then
   if d is null or d>current_date+1 then raise exception 'fields'; end if;
   insert into our_private.rooms(a,first_name,since) values(u,t,d) returning * into r;
  elsif op='join' then
   insert into our_private.tries as z values(u,now(),1) on conflict(uid) do update set
    n=case when z.at_time<now()-interval '15 minutes' then 1 else z.n+1 end,
    at_time=case when z.at_time<now()-interval '15 minutes' then now() else z.at_time end returning n into attempts;
   if attempts>5 then return jsonb_build_object('error','limit'); end if;
   update our_private.rooms set b=u,second_name=t,invite=null,expires=null
    where invite=p->>'code' and b is null and a<>u and expires>now() returning * into r;
   if not found then return jsonb_build_object('error','code'); end if;
  else return jsonb_build_object('stage','choose'); end if;
 end if;
 if r.a=u and r.b is null and (op='renew' or r.invite is null) then
  for i in 1..10 loop
   candidate:=lpad(((('x'||substr(replace(gen_random_uuid()::text,'-',''),1,8))::bit(32)::bigint)%1000000)::text,6,'0');
   begin
    update our_private.rooms set invite=candidate,expires=now()+interval '15 minutes' where a=u and b is null returning * into r;
    if not found then raise exception 'changed'; end if;
    exit;
   exception when unique_violation then null; end;
  end loop;
 end if;
 if length(img)>550000 or (img is not null and img !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'photo'; end if;
 if op='petKey' then
  insert into our_private.pet_keys(member) values(u) on conflict(member)
  do update set member=excluded.member returning token into ticket;
  return to_jsonb(ticket);
 elsif op='petRevoke' then
  delete from our_private.pet_keys where member=u;
  return 'true'::jsonb;
 elsif op='care' then
  select * into r from our_private.rooms where a=r.a for update;
  if k='rename' and coalesce(length(t),0) between 1 and 20 then
   update our_private.rooms set pet=pet||jsonb_build_object('name',t)
    where a=r.a returning * into r;
  elsif k='wear' and our_private.pet_xp(r.pet)>=(case t
   when 'plain' then 0 when 'bow' then 20 when 'flower' then 60
   when 'glasses' then 200 when 'wizard' then 560 when 'crown' then 1320 end) then
   update our_private.rooms set pet=pet||jsonb_build_object('wear',t)
    where a=r.a returning * into r;
  elsif k in ('feed','play','pat') then
   stamp:=u::text||':'||k;
   gain:=case when (r.pet->>stamp)::timestamptz>now()-interval '4 hours' then 0 else 1 end;
   update our_private.rooms set pet=pet||jsonb_build_object(
    'xp',our_private.pet_xp(r.pet)+gain,
    stamp,case when gain=1 then now() else (r.pet->>stamp)::timestamptz end,
    k,now(),'last',k,'who',u,'when',now(),
    'count',coalesce((pet->>'count')::bigint,0)+1,
    u::text,coalesce((pet->>u::text)::bigint,0)+1)
    where a=r.a returning * into r;
  else raise exception 'fields'; end if;
  return r.pet;
 elsif op='cover' then update our_private.rooms set cover=img,version=gen_random_uuid() where a=r.a returning * into r;
 elsif op='date' then if d is null or d>current_date+1 then raise exception 'fields'; end if; update our_private.rooms set since=d where a=r.a returning * into r;
 elsif op='image' then
 if ident is null then return to_jsonb(r.cover); end if;
 return (select to_jsonb(photo) from our_private.notes where owner in (r.a,r.b) and id=ident and kind='memory');
 elsif op='add' then
 if k is null or k not in ('memory','plan','wish','letter','answer','mood') or coalesce(length(t),0) not between 1 and 2000 or d is null then raise exception 'fields'; end if;
 if k='mood' then delete from our_private.notes where owner=u and kind=k; end if;
 insert into our_private.notes(owner,kind,day,body,photo,lat,lng) values(u,k,d,t,case when k='memory' then img end,(p->>'lat')::float,(p->>'lng')::float);
 elsif op='toggle' then update our_private.notes set done=not done where owner in (r.a,r.b) and id=ident and kind='wish';
 elsif op='delete' then delete from our_private.notes where owner in (r.a,r.b) and id=ident and owner=u and kind<>'answer';
 end if;
 return jsonb_build_object('pet',r.pet,'me',u,'a',r.a,'b',r.b,'first',r.first_name,'second',r.second_name,'since',r.since,'code',r.invite,'version',r.version,'expires',r.expires,'items',
 coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'kind',kind,'day',day,'owner',owner,'done',done,'photo',photo is not null,'lat',lat,'lng',lng,'body',
 case when kind='letter' and day>(now() at time zone 'UTC')::date then null
 when kind='answer' and owner<>u and not exists(select from our_private.notes x where x.kind='answer' and x.day=n.day and x.owner=u) then null else body end) order by created desc) from our_private.notes n where n.owner in (r.a,r.b)),'[]'::jsonb));
end $$;
revoke all on function public.our_app(text,jsonb) from public,anon;
grant execute on function public.our_app(text,jsonb) to authenticated;
create or replace function public.my_us_ping() returns integer
language sql stable security invoker set search_path = '' as $$ select 1 $$;
revoke all on function public.my_us_ping() from public, authenticated;
grant execute on function public.my_us_ping() to anon;
notify pgrst, 'reload schema';
commit;
