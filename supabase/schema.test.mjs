// Runs schema.sql in an in-memory Postgres and checks who can do what.
// Starts from an older schema to check that the migration works.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new PGlite();
const ADMIN = '00000000-0000-0000-0000-000000000001';
const OTHER = '00000000-0000-0000-0000-000000000002';

await db.exec(`
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  create publication supabase_realtime;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  insert into auth.users values ('${ADMIN}', 'admin@test'), ('${OTHER}', 'other@test');

  create table volunteers (id uuid primary key default gen_random_uuid(), name text not null, email text not null,
    phone text not null, city text not null, skills text, availability text, message text,
    "appliedRole" text, status text default 'Pending Review', "createdAt" timestamptz default now());
  create table impact_metrics (id text primary key, "currentKg" integer not null, "targetKg" integer not null,
    "volunteersCount" integer not null, "eventsCount" integer not null, "communitiesCount" integer not null);
  create view metrics as select * from impact_metrics;
  create table logs (id uuid primary key default gen_random_uuid(), type text not null, description text not null,
    value text, timestamp text not null);
  insert into impact_metrics values ('system_metrics', 8000, 12000, 530, 113, 5);
  alter table volunteers enable row level security;
  create policy "Public can view volunteers" on volunteers for select to public using (true);
`);

const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
await db.exec(schema);
await db.exec(schema); // must be safe to run twice
await db.exec(`insert into admins values ('${ADMIN}')`);

async function as(role, uid, sql) {
  await db.exec(`set role ${role}; select set_config('test.uid', '${uid}', false);`);
  try {
    return await db.query(sql);
  } finally {
    await db.exec('reset role');
  }
}
const denied = (p, what) => assert.rejects(p, /denied|violates row-level security/, what);
const metrics = async () => (await as('anon', '', 'select * from impact_metrics')).rows[0];
const apply = (extra = '') =>
  `insert into volunteers (name, email, phone, city, status) values ('Asha', 'a@b.in', '+91 90000 00000', 'Hyderabad', 'Pending Review') ${extra}`;

assert.equal(Number((await metrics()).currentKg), 8000, 'existing figures survive the migration');

for (const [role, uid] of [['anon', ''], ['authenticated', OTHER]]) {
  await as(role, uid, apply());
  assert.equal((await as(role, uid, 'select * from volunteers')).rows.length, 0, `${role} cannot read volunteers`);
  assert.equal((await as(role, uid, "update volunteers set status = 'Approved'")).affectedRows, 0);
  assert.equal((await as(role, uid, 'delete from volunteers')).affectedRows, 0);
  assert.equal((await as(role, uid, 'update impact_metrics set "currentKg" = 1')).affectedRows, 0);
  assert.equal((await as(role, uid, 'select * from logs')).rows.length, 0);
  assert.equal((await as(role, uid, 'select * from admins')).rows.length, 0);
  await denied(as(role, uid, `insert into admins values ('${OTHER}')`), 'cannot self-promote');
  await denied(as(role, uid, "insert into collections (material, kg) values ('Metal', 5)"));
  await denied(as(role, uid, "insert into logs (type, description) values ('x', 'y')"));
  await denied(as(role, uid, apply().replace("'Pending Review')", "'Approved')")), 'cannot self-approve');
}
await assert.rejects(as('anon', '', 'select * from metrics'), /does not exist/);

await as('authenticated', ADMIN, "insert into collections (material, kg) values ('Metal', 120.5)");
assert.equal(Number((await metrics()).currentKg), 8120.5);
await as('authenticated', ADMIN, 'update collections set kg = 100');
assert.equal(Number((await metrics()).currentKg), 8100);
await as('authenticated', ADMIN, 'delete from collections');
assert.equal(Number((await metrics()).currentKg), 8000);

const { rows } = await as('authenticated', ADMIN, 'select id from volunteers');
assert.equal(rows.length, 2);
await as('authenticated', ADMIN, `update volunteers set status = 'Approved' where id = '${rows[0].id}'`);
assert.equal((await metrics()).volunteersCount, 531);
await as('authenticated', ADMIN, `delete from volunteers where id = '${rows[0].id}'`);
assert.equal((await metrics()).volunteersCount, 530);
await as('anon', '', "insert into initiatives (name, email, phone, city, category) values ('Block C', 'c@d.in', '9000000000', 'Pune', 'School')");
assert.ok((await as('authenticated', ADMIN, 'select * from logs')).rows.length >= 6);

console.log('Schema and access rules: all checks passed');
process.exit(0);
