-- ============================================================
-- Actorgate Platform — Supabase Schema
-- Supabase SQL Editor에서 전체 복사 후 실행하세요
-- ============================================================

-- 1. PROFILES (Supabase Auth와 연동)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text,
  role text not null check (role in ('coach', 'actor')),
  created_at timestamptz default now()
);

-- 2. ACTORS (배우 — 코치와 연결)
create table actors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  coach_id uuid references profiles(id) on delete set null,
  current_work text,
  created_at timestamptz default now()
);

-- 3. LOGS (수업일지)
create table logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references actors(id) on delete cascade not null,
  coach_id uuid references profiles(id) not null,
  session_number integer not null,
  work_title text not null,
  session_date date not null,
  tags text[] default '{}',

  -- 수업일지 5개 섹션
  dialogue text,                   -- 추출 대사
  discoveries jsonb default '[]',  -- 오늘 수업에서 발견한 것
  book_connections jsonb default '[]', -- 본질의 구조 연결
  trainings jsonb default '[]',    -- 훈련 제안
  next_preview jsonb,              -- 다음 수업 예고 (골드 카드)
  memo text,                       -- 배우에게 보내는 메모

  published boolean default false, -- false=임시저장, true=배우에게 공개
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- updated_at 자동 갱신 트리거
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger logs_updated_at
  before update on logs
  for each row execute function update_updated_at();

-- ============================================================
-- RLS (Row Level Security) — 핵심 보안 정책
-- ============================================================

alter table profiles enable row level security;
alter table actors enable row level security;
alter table logs enable row level security;

-- PROFILES
create policy "본인 프로필만 읽기"
  on profiles for select
  using (auth.uid() = id);

create policy "본인 프로필 수정"
  on profiles for update
  using (auth.uid() = id);

-- 회원가입 시 자동으로 프로필 생성하는 함수
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'actor')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ACTORS
create policy "코치는 담당 배우 목록 조회"
  on actors for select
  using (
    coach_id = auth.uid()
    or profile_id = auth.uid()
  );

create policy "코치만 배우 추가"
  on actors for insert
  with check (coach_id = auth.uid());

create policy "코치만 배우 정보 수정"
  on actors for update
  using (coach_id = auth.uid());

-- LOGS
create policy "코치는 담당 배우 일지 전체 접근"
  on logs for all
  using (coach_id = auth.uid());

create policy "배우는 본인의 published 일지만 읽기"
  on logs for select
  using (
    published = true
    and actor_id in (
      select id from actors where profile_id = auth.uid()
    )
  );

-- ============================================================
-- 샘플 데이터 구조 예시 (jsonb 필드 참고용)
-- ============================================================

/*
discoveries 예시:
[
  {
    "num": "01",
    "title": "화법 — 관객과 함께 도착하기",
    "content": "이 대사는 감정을 전달하는 대사가 아니다...",
    "quote": "배우가 먼저 도착해버리면, 그 결합이 일어나지 않는다."
  }
]

book_connections 예시:
[
  {
    "chapter": "Chapter 6 · 행동의 리듬",
    "tag": "정지 (Pause)",
    "subtitle": "밀도 높은 침묵",
    "book_quote": "정지는 '비어 있는 시간'이 아니라 '가장 밀도 높은 시간'이다.",
    "content": "이 장면에서 가장 중요한 도구는 침묵이다..."
  }
]

trainings 예시:
[
  {
    "title": "훈련 1 — 이미지 정지 훈련 (매일 10분)",
    "steps": [
      { "content": "깜깜한 밤...", "check": "침묵이 어색하게 느껴지지 않을 때 = 밀도가 생긴 것" },
      { "content": "같은 훈련을 녹화한다..." }
    ]
  }
]

next_preview 예시:
{
  "title": "공허 설계를 위한 생각 열기",
  "items": [
    { "content": "공허 설계란 무엇인가...", "tip": "힌트: 강한 척이..." }
  ],
  "questions": ["질문 1...", "질문 2...", "질문 3..."]
}
*/
