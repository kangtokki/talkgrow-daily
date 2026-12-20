# 서버 자동 백업 (GitHub Actions)

`.github/workflows/backup.yml`이 **월요일·목요일 새벽 3시(한국 시간)**에 Supabase 서버를 통째로 받아 둔다.

- **받는 것**: DB(`public`·`auth`·`storage` 스키마 — 기록, 당근, 챌린지, 길드, 로그인 계정) + Storage 파일(녹음·사진). 읽어주기 음성 캐시 `tts-cache`는 다시 만들 수 있어서 뺀다.
- **보관**: 비밀번호로 잠근 파일(`talkgrow-backup-YYYY-MM-DD.tgz.enc`)을 GitHub Actions 아티팩트로 **90일** 보관한다. 일주일에 두 번이니 약 26개가 남는다.
- **저장소가 공개라서** 백업을 저장소 파일로 올리지 않고, 아티팩트도 반드시 암호화한다. 비밀번호 없이는 아무도 열 수 없다.
- **덤**: 일주일에 두 번 DB에 접속하니 무료 플랜의 "1주일 활동 없음 → 일시 중지"도 막아 준다.
- 비용: 공개 저장소의 GitHub Actions는 무료다.

## 처음 한 번 설정 (운영자)

GitHub 저장소 → **Settings → Secrets and variables → Actions → New repository secret**에 4개를 넣는다. 값은 채팅·코드에 붙이지 않는다.

| 이름 | 값 | 어디서 |
| --- | --- | --- |
| `SUPABASE_DB_URL` | `postgresql://postgres.<ref>:<DB 비밀번호>@aws-0-<region>.pooler.supabase.com:5432/postgres` | Supabase → Connect → **Session pooler** 주소 (GitHub 서버는 IPv6가 없어서 Direct 주소는 안 된다) |
| `SUPABASE_URL` | `https://<ref>.supabase.co` | Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role 키 | Project Settings → API Keys (비밀 키, 앱에는 절대 넣지 않는다) |
| `BACKUP_PASSPHRASE` | 길고 외우기 쉬운 문장 (예: 단어 5개 이상) | 직접 정한다. **잃어버리면 백업을 못 연다** → 비밀번호 관리자에 따로 적어 둔다 |

- `SUPABASE_SERVICE_ROLE_KEY`를 안 넣으면 DB만 백업하고 녹음·사진 파일은 건너뛴다.
- 두 값(`SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`)이 없으면 작업은 실패하지 않고 "건너뛰어요" 안내만 남긴다.

**바로 한 번 돌려 보기**: 저장소 → Actions → `server-backup` → **Run workflow**. 초록 체크가 뜨면 그 실행 화면 맨 아래 Artifacts에 파일이 보인다.

## 되살리기

1. Actions → `server-backup` → 원하는 날짜 실행 → Artifacts에서 zip을 내려받아 푼다.
2. 터미널에서 잠금 해제:

```bash
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in talkgrow-backup-2026-12-21.tgz.enc | tar -xz -C restore/
# 비밀번호(BACKUP_PASSPHRASE)를 묻는다. 틀리면 "bad decrypt"
```

3. `restore/db.dump` = DB, `restore/storage/<버킷>/<경로>` = 파일, `restore/storage/storage-summary.json` = 버킷별 개수·용량.
4. 표 하나만 되살리기 (예: 실수로 지운 당근 기록):

```bash
pg_restore --list restore/db.dump | grep carrot_ledger
pg_restore -d "$SUPABASE_DB_URL" --data-only -t carrot_ledger restore/db.dump
```

5. 프로젝트 통째로 새로 만들 때: 새 프로젝트에 `supabase db push`로 표를 만든 뒤 `pg_restore -d "<새 주소>" --data-only --disable-triggers restore/db.dump`, 파일은 Supabase 대시보드 Storage에 같은 경로로 올린다. 큰 복구는 Claude에게 "docs/backup.md 보고 복구해 줘"라고 맡기면 된다.

## 참고

- 공개 저장소에 60일 동안 커밋이 없으면 GitHub이 예약 작업을 멈춘다. 그때는 Actions 화면에서 다시 켠다.
- 시각을 바꾸려면 `backup.yml`의 `cron`(UTC 기준)을 고친다.
- 테스트: `node tools/backup-storage.mjs`는 가짜 Storage 서버로, 암호화/복호화는 로컬 Postgres 덤프로 확인했다(2026-12-20).
