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
create or replace function public.our_app(op text, p jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); r our_private.pair; d date:=(p->>'day')::date;
 k text:=p->>'kind'; t text:=trim(p->>'body'); img text:=p->>'photo'; ident uuid:=(p->>'id')::uuid;
begin
 if u is null then raise exception 'login'; end if;
 if length(img)>550000 or (img is not null and img !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'photo'; end if;
 if op='create' then
 insert into our_private.pair(a,first_name,since) values(u,left(t,32),d);
 elsif op='join' then
 update our_private.pair set b=u,second_name=left(t,32),invite=null where b is null and a<>u and invite=p->>'code';
 if not found then raise exception 'code'; end if;
 end if;
 select * into r from our_private.pair where a=u or b=u;
 if not found then return jsonb_build_object('stage',case when exists(select from our_private.pair) then 'join' else 'create' end); end if;
 if op='cover' then update our_private.pair set cover=img,version=gen_random_uuid();
 elsif op='date' then update our_private.pair set since=d;
 elsif op='image' then
 if ident is null then return to_jsonb(r.cover); end if;
 return (select to_jsonb(photo) from our_private.notes where id=ident and kind='memory');
 elsif op='add' then
 if k not in ('memory','plan','wish','letter','answer','mood') or coalesce(length(t),0) not between 1 and 2000 or d is null then raise exception 'fields'; end if;
 if k='mood' then delete from our_private.notes where owner=u and kind=k; end if;
 insert into our_private.notes(owner,kind,day,body,photo,lat,lng) values(u,k,d,t,case when k='memory' then img end,(p->>'lat')::float,(p->>'lng')::float);
 elsif op='toggle' then update our_private.notes set done=not done where id=ident and kind='wish';
 elsif op='delete' then delete from our_private.notes where id=ident and owner=u and kind<>'answer';
 end if;
 return jsonb_build_object('me',u,'a',r.a,'b',r.b,'first',r.first_name,'second',r.second_name,'since',(select since from our_private.pair),'code',r.invite,'version',(select version from our_private.pair),'items',
 coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'kind',kind,'day',day,'owner',owner,'done',done,'photo',photo is not null,'lat',lat,'lng',lng,'body',
 case when kind='letter' and day>(now() at time zone 'UTC')::date then null
 when kind='answer' and owner<>u and not exists(select from our_private.notes x where x.kind='answer' and x.day=n.day and x.owner=u) then null else body end) order by created desc) from our_private.notes n),'[]'::jsonb));
end $$;
revoke all on function public.our_app(text,jsonb) from public,anon;
grant execute on function public.our_app(text,jsonb) to authenticated;
commit;
