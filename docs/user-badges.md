# 기수 · 수료 뱃지 / 시험 성적 인증 — `user_badges`

v170 (2026-12-20)에서 화면에 먼저 붙인 **기수 · 수료 뱃지**(기수·챌린지 완주 디지털 수료증)와 **말하기 시험 4종 성적 인증**(OPIc · 토익스피킹 · IELTS · TOEFL)을 서버에 연결할 때 쓰는 표와 운영 절차다. 앱은 아직 기기에 저장한다(`st.cohorts`, `st.examBadge`). `api.js`·`index.html` 연결은 다음 단계다.

## 앱이 쓰는 모양 (이미 구현됨)

- `st.cohorts`: `[{ id, kind:'cohort', cohort:'book-club-1', title:'원서읽기 1기 수료', en:'BOOK CLUB · 1ST', date:'2026-08-30', serial:'TG-BC1-042', note? }]`
  - `?debug=1`은 `COHORT_DEMO`(원서읽기 1기 수료 · 원서읽기 2기 수료 · 오픽 챌린지 완주)로 채운다.
  - 마이 → `시험 준비`의 `#cohortMy`, 친구 영어 페이지 `#memPage`의 `renderCohortList()`가 같은 배열을 그린다. 항목을 누르면 `#certDlg` 수료증(`openCert(b, owner)`)이 열린다.
  - `social.js` `SOCIAL_MEMBERS[].cohorts`는 친구 예시 데이터다(같은 모양).
- `st.examBadge`: `{ type:'OPIc'|'TOEIC Speaking'|'IELTS'|'TOEFL', grade, ts, shot }` — `shot`은 캡처를 올렸는지 여부만(데모). 배지 pill은 `badgeEl()`이 `badgeShort()`로 짧게(TOEIC `200`, TOEFL `28`, IELTS `8.0`, OPIc `AL`) 표시하고 `title`에 `TOEFL Speaking 28 · Total 105+`처럼 전체를 적는다.
- `EXAM_GRADES` (index.html): OPIc `AL·IH·IM3·IM2·IM1` / TOEIC Speaking `AL(200)…IM1(140)` / IELTS `8.5…6.0` / TOEFL `30 · 110+ … 20 · 80+`.

## 표 `public.user_badges`

한 표에 `kind`로 둘 다 담는다(기수 수료증 + 시험 성적 인증). 실제 적용용 SQL 초안이다 — 마이그레이션으로 넣을 때는 `supabase/migrations/<timestamp>_user_badges.sql`로 만들고 `docs/beta-server.md` 파일 표에 추가한다.

```sql
create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cohort','exam')),

  -- kind='cohort' — 기수 · 챌린지 수료 (앱 st.cohorts와 1:1)
  cohort text check (cohort is null or cohort ~ '^[a-z0-9-]{2,32}$'),  -- 'book-club-1' | 'opic-challenge' …
  title text check (title is null or char_length(title) between 1 and 40),  -- '원서읽기 1기 수료'
  en text check (en is null or char_length(en) <= 40),                   -- 'BOOK CLUB · 1ST'
  serial text check (serial is null or serial ~ '^TG-[A-Z0-9-]{3,20}$'), -- 'TG-BC1-042' (수료증 번호)

  -- kind='exam' — 말하기 시험 성적 인증 (앱 st.examBadge와 1:1)
  exam_type text check (exam_type is null or exam_type in ('OPIc','TOEIC Speaking','IELTS','TOEFL')),
  grade text check (grade is null or char_length(grade) <= 20),          -- 'AL' | 'AL(200)' | '8.5' | '30 · 110+'
  evidence_path text,                                                    -- 비공개 버킷 badge-evidence/<user_id>/<파일>

  awarded_at timestamptz not null default now(),   -- 수료일 / 인증일 (수료증에 표시)
  issued_by uuid references auth.users(id) on delete set null,  -- 발급한 운영자. 자동 발급이면 null
  status text not null default 'active' check (status in ('active','revoked')),
  note text check (note is null or char_length(note) <= 120),
  created_at timestamptz not null default now(),

  check (
    (kind = 'cohort' and cohort is not null and title is not null)
    or (kind = 'exam' and exam_type is not null and grade is not null)
  )
);

-- 한 사람에게 같은 기수 수료증은 하나, 같은 시험 인증은 하나만 active
create unique index if not exists user_badges_cohort_uidx
  on public.user_badges(user_id, cohort) where kind = 'cohort' and status = 'active';
create unique index if not exists user_badges_exam_uidx
  on public.user_badges(user_id, exam_type) where kind = 'exam' and status = 'active';
create index if not exists user_badges_user on public.user_badges(user_id, status);
```

### RLS · 권한

쓰기는 클라이언트에 열지 않는다(운영자 = service role / SQL Editor / Edge Function만).

```sql
alter table public.user_badges enable row level security;

-- 본인 것은 모두 읽기 (증빙 파일 경로 포함)
create policy "user_badges read mine" on public.user_badges
  for select to authenticated using (user_id = auth.uid() and status = 'active');

grant select on public.user_badges to authenticated;
-- insert/update/delete 정책 없음 = anon·authenticated 불가. service_role만 쓴다.
```

다른 사람(같은 길드·친구 페이지)에게 보여 줄 때는 증빙 경로(`evidence_path`)를 빼고 공개 칸만 돌려주는 security definer RPC를 둔다:

```sql
create or replace function public.tg_badges_of(target uuid) returns table (
  kind text, cohort text, title text, en text, serial text,
  exam_type text, grade text, awarded_at timestamptz
) language sql stable security definer set search_path = public as $$
  select kind, cohort, title, en, serial, exam_type, grade, awarded_at
    from user_badges
   where user_id = target and status = 'active'
     and (user_id = auth.uid() or public.tg_same_guild(target))  -- 길드원 공개 범위 (guilds 마이그레이션)
   order by awarded_at;
$$;
```

### 증빙(성적 캡처) Storage

- 비공개 버킷 `badge-evidence` (public=false). 경로 `badge-evidence/<user_id>/<exam_type>-<timestamp>.jpg|png`.
- 업로드 정책: 본인 폴더만 insert(`storage.foldername(name))[1] = auth.uid()`). 읽기는 본인 + service role(운영자 심사)만.
- 앱의 `#badgeDlg` 캡처 미리보기(`#bFile` → `#bImg`)가 지금은 `URL.createObjectURL` 로컬 미리보기만 한다. 서버 연결 후 업로드 → `evidence_path` 저장.
- `privacy.html`「내 사진과 녹음」 줄에 “성적 캡처는 인증 심사 때만 서버에 올라가고, 인증 후에도 본인과 운영자만 본다”를 추가한다.

## 운영자(관리자) 발급 흐름

1. **기수 수료증 발급** — 기수(원서읽기 N기 · 오픽 챌린지 등)가 끝나면 수료자 명단을 정해 한 번에 넣는다.

   ```sql
   -- 예: 원서읽기 2기 수료자에게 '원서읽기 2기 수료' 수료증
   insert into public.user_badges (user_id, kind, cohort, title, en, serial, awarded_at, issued_by, note)
   select u.id, 'cohort', 'book-club-2', '원서읽기 2기 수료', 'BOOK CLUB · 2ND',
          'TG-BC2-' || lpad(row_number() over (order by u.created_at)::text, 3, '0'),
          '2026-10-25', '<operator uuid>', '2기 6주 완주'
     from auth.users u
    where u.id in ('<uuid1>', '<uuid2>', '…')
   on conflict (user_id, cohort) where kind = 'cohort' and status = 'active'
   do nothing;   -- 이미 있으면 건너뜀 (재실행 안전)
   ```

   - `cohort` id 규칙: 길드 id를 그대로 쓴다(`book-club-1`, `book-club-2`, `opic-challenge`…). 새 기수는 `book-club-3`처럼.
   - `serial`: `TG-<기수코드><3자리>`(예: `TG-BC2-038`). 이미 쓰는 번호가 있으면 다음 번호로. 수료증(`#certDlg`)에 그대로 찍힌다.
   - `awarded_at`: 수료일(그 기수 마지막 날). 수료증의 ‘수료일’이 이 값이다.

2. **시험 성적 인증** — 사용자가 `#badgeDlg`에서 시험·등급을 고르고 캡처를 올리면(서버 연결 후) `badge-evidence`에 올라간다. 운영자가 캡처를 확인하고 `kind='exam'` 행을 넣는다.

   ```sql
   insert into public.user_badges (user_id, kind, exam_type, grade, evidence_path, awarded_at, issued_by, note)
   values ('<user uuid>', 'exam', 'TOEFL', '28 · 105+', '<user uuid>/TOEFL-1797752806.png', now(), '<operator uuid>', '캡처 확인')
   on conflict (user_id, exam_type) where kind = 'exam' and status = 'active'
   do update set grade = excluded.grade, evidence_path = excluded.evidence_path,
                 awarded_at = excluded.awarded_at, issued_by = excluded.issued_by, note = excluded.note;
   ```

   - 이 행이 있으면 앱의 `st.examBadge`는 “서버 인증”이 된다. 없을 때의 `st.examBadge`는 데모(기기) 인증이다.
   - 잘못 발급했으면 지우지 말고 `status='revoked'`, `note`에 사유를 남긴다(감사 기록).

3. **앱으로 내려보내기** (다음 단계 — `api.js` / `index.html` 연결)
   - 로그인 직후 `TGSYNC.afterLogin()`에서 `user_badges`(본인 active)를 읽어:
     - `kind='cohort'` → `st.cohorts = rows.map(r => ({id:r.id, kind:'cohort', cohort:r.cohort, title:r.title, en:r.en, date:r.awarded_at.slice(0,10), serial:r.serial, note:r.note||undefined}))`
     - `kind='exam'` → `st.examBadge = {type:r.exam_type, grade:r.grade, ts:+new Date(r.awarded_at), shot:!!r.evidence_path, verified:true}`
   - 친구 페이지·피드의 `SOCIAL_MEMBERS[].cohorts`·`badge`는 `tg_badges_of(user_id)` 결과로 바꾼다.
   - 예상 API 모양:

   ```js
   TGAPI.badges.mine() → Promise<{cohorts:[{id,cohort,title,en,date,serial}], examBadge:{type,grade,ts,shot,verified}|null}>
   TGAPI.badges.of(userId) → Promise<[{kind:'cohort',…}|{kind:'exam',…}]>   // 증빙 경로 없음
   TGAPI.badges.submitExam({type, grade, file}) → Promise<{ok:true}>           // badge-evidence 업로드 + 심사 대기
   ```

4. **발급 이력**: `user_badges` 행의 `issued_by`·`created_at`·`status`·`note`가 그대로 이력이다. 일괄 발급 스크립트는 `on conflict do nothing`으로 다시 돌려도 안전하다.
