alter table profiles add column if not exists avatar text not null default '🦊';
alter table profiles add column if not exists bio text not null default '' check (char_length(bio) <= 100);
alter table profiles add column if not exists target text not null default 'N5' check (target in ('N5','N4','N3','N2','N1'));
