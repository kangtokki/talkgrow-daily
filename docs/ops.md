# 운영자 SQL 모음

Supabase 대시보드 → SQL Editor에서 실행한다(service role 권한). 사람을 가리킬 때는 user id(uuid)를 쓴다. 닉네임은 겹칠 수 있다.

## 신고 처리 (24시간 안에)

```sql
select jsonb_pretty(mod_queue());                         -- 처리할 신고: 대상별 신고 수·이유·메모·글 내용·숨김 여부
select mod_action('seereal', '<target id>', true);        -- 숨기고 신고 닫기 (kind: seereal · talk · profile · guild)
select mod_action('talk', '<target id>', false);          -- 문제없음: 되살리고 신고 기각
select mod_ban('<user id>', 7, '반복 스팸');               -- 7일 이용 정지(새 시리얼로그·공유 금지, 자기 기록은 저장됨). 0이면 해제
```

- 경고: `cron`의 `usage`가 처리 안 한 신고가 12시간을 넘으면 웹후크로 알린다(`ALERT_WEBHOOK_URL`).
- 사진 확인: 대시보드 → Storage → `seereal` 버킷에서 `mod_queue`의 `content.photo` 경로.

## 사용량

```sql
select jsonb_pretty(ops_usage());          -- 오늘·이번 달: AI 교정 횟수, 읽어주기 글자, 받아쓰기 초, 열린 신고
select jsonb_pretty(beta_stats());         -- 가입자, 오늘·이번 주 인증한 사람, 시리얼로그, 백업, 파일 수
```

80%·95%를 넘으면 `usage` 경고가 하루 한 번 온다. 한도를 바꾸려면 `supabase secrets set STT_MONTH_SECS=...` 처럼 각 함수와 `cron`에 같은 값을 넣는다.

## 수료 뱃지 발급

```sql
-- 원서읽기 3기 수료자 일괄 발급. 번호는 배열 순서대로 TG-BC3-001, 002 …. 이미 받은 사람은 건너뛴다
select ops_issue_cohort('book-3', '원서읽기 3기 수료', 'BOOK CLUB · 3RD', 'BC3',
  array['<user id 1>', '<user id 2>']::uuid[], '2026-12-27');
update user_badges set revoked_at = now() where serial = 'TG-BC3-002';   -- 취소
```

user id 찾기: `select user_id, nickname from profiles where nickname ilike '%은진%';`
