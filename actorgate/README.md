# Actorgate — 수업일지 플랫폼

배우 코칭 수업일지를 관리하는 웹 플랫폼입니다.  
선생님이 수업일지를 올리면, 배우가 언제 어디서든 열람하고 PDF로 저장할 수 있어요.

---

## 🚀 셋업 순서

### 1단계 — Supabase 설정

1. [supabase.com](https://supabase.com) 에서 무료 계정 생성
2. **New project** 클릭 → 프로젝트 이름: `actorgate`
3. **SQL Editor** → `supabase/schema.sql` 전체 내용 붙여넣고 **Run**
4. **Authentication → Providers → Email** → Enable 확인
5. **Authentication → Email Templates** → Magic Link 이메일 한국어로 수정 (선택)
6. **Settings → API** → URL, anon key 복사

### 2단계 — 환경변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열고 Supabase에서 복사한 값 입력:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 3단계 — 로컬 실행

```bash
npm install
npm run dev
```

→ http://localhost:3000 접속

### 4단계 — 첫 계정 생성 (선생님)

Supabase **Table Editor → profiles** 에서 첫 코치 계정 수동 등록:
1. `auth.users`에서 이메일로 로그인 후 생성된 user id 확인
2. `profiles` 테이블에 role을 `'coach'`로 설정

또는 로그인 후 Supabase SQL로:
```sql
update profiles set role = 'coach', name = '수연' where email = 'your@email.com';
```

### 5단계 — Vercel 배포

```bash
# GitHub에 올리기
git init && git add . && git commit -m "init"
git remote add origin https://github.com/yourname/actorgate.git
git push -u origin main
```

1. [vercel.com](https://vercel.com) → **Import Project** → GitHub 레포 선택
2. **Environment Variables**에 `.env.local`의 값 입력
3. **Deploy** 클릭 → 자동 배포 완료

---

## 📁 주요 파일

| 파일 | 설명 |
|------|------|
| `supabase/schema.sql` | DB 테이블 + 보안 정책 |
| `src/lib/types.ts` | TypeScript 타입 정의 |
| `src/lib/supabase.ts` | Supabase 클라이언트 |
| `src/app/login/page.tsx` | 매직 링크 로그인 |
| `src/app/coach/page.tsx` | 선생님 대시보드 |
| `src/app/coach/logs/new/page.tsx` | 수업일지 작성 |
| `src/app/student/page.tsx` | 배우 내 수업 목록 |
| `src/app/student/logs/[id]/page.tsx` | 수업일지 상세 + PDF |
| `src/app/globals.css` | Actorgate 디자인 시스템 |

---

## 🎨 수업일지 구조 (jsonb 필드)

Claude가 생성한 수업일지를 웹 폼에 입력할 때 참고하세요.

**discoveries** (오늘 수업에서 발견한 것)
```json
[
  {
    "num": "01",
    "title": "화법 — 관객과 함께 도착하기",
    "content": "이 대사는 감정을 전달하는 대사가 아니다...",
    "quote": "배우가 먼저 도착해버리면..."
  }
]
```

**book_connections** (본질의 구조 연결)
```json
[
  {
    "chapter": "Chapter 6 · 행동의 리듬",
    "tag": "정지 (Pause)",
    "subtitle": "밀도 높은 침묵",
    "book_quote": "정지는 '비어 있는 시간'이 아니라...",
    "content": "이 장면에서 가장 중요한 도구는 침묵이다..."
  }
]
```

**trainings** (훈련 제안)
```json
[
  {
    "title": "훈련 1 — 이미지 정지 훈련",
    "steps": [
      { "content": "각 문장을 말하고 기다린다...", "check": "침묵이 어색하지 않을 때" }
    ]
  }
]
```

---

## 🔐 보안 구조

- 배우는 **본인 수업일지만** 조회 가능 (RLS)
- 코치는 **담당 배우 전체** 조회·수정 가능
- `published: false` 임시저장 일지는 배우에게 보이지 않음
- Supabase Auth로 인증, 비밀번호 없는 매직 링크 방식

---

## 📞 도움이 필요하다면

Claude에게 물어보세요. 이 프로젝트 구조를 알고 있어요.
