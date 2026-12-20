#!/usr/bin/env bash
# 베타 서버 SQL 테스트: 빈 DB를 만들어 shim → 마이그레이션 전부 → 테스트 순서로 돌린다.
# 사용: PGHOST=/tmp/pg PGPORT=54399 PGUSER=postgres bash tests/sql/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
DB=tg_beta_test
psql -q -d postgres -c "drop database if exists $DB" -c "create database $DB"
P="psql -q -v ON_ERROR_STOP=1 -d $DB"
$P -f tests/sql/shim.sql >/dev/null 2>&1
for f in supabase/migrations/*.sql; do $P -f "$f" 2>&1 | grep -v NOTICE || true; done
# 실제 Supabase처럼 service_role은 모든 표를 다룬다
$P -c "grant all on all tables in schema public to service_role; grant all on all sequences in schema public to service_role" 
for t in tests/sql/*_test.sql; do echo "== $t"; $P -f "$t" 2>&1 | grep -E 'ok -|ASSERT|ERROR|PASSED' | sed 's/^psql:[^ ]* NOTICE:  //'; done
