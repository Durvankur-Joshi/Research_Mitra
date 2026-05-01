"""
Supabase SQL schema — run these in the Supabase SQL Editor.

---------------------------------------------------------------
-- Enable pgvector extension
---------------------------------------------------------------
create extension if not exists vector;

---------------------------------------------------------------
-- papers table
---------------------------------------------------------------
create table if not exists papers (
    id          uuid primary key default gen_random_uuid(),
    title       text not null,
    content     text not null,
    source      text,
    topic       text,
    embedding   vector(384),
    created_at  timestamptz default now()
);

-- Index for fast similarity search
create index if not exists papers_embedding_idx
    on papers using ivfflat (embedding vector_cosine_ops)
    with (lists = 100);

create index if not exists papers_topic_idx on papers (topic);

---------------------------------------------------------------
-- chat_history table
---------------------------------------------------------------
create table if not exists chat_history (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid references auth.users(id) on delete cascade,
    session_id  text,
    message     text not null,
    response    text not null,
    topic       text,
    timestamp   timestamptz default now()
);

create index if not exists chat_session_idx on chat_history (session_id);

---------------------------------------------------------------
-- match_papers RPC function (cosine similarity)
---------------------------------------------------------------
create or replace function match_papers(
    query_embedding vector(384),
    match_count     int default 5
)
returns table (
    id        uuid,
    title     text,
    content   text,
    source    text,
    topic     text,
    similarity float
)
language sql stable
as $$
    select
        id, title, content, source, topic,
        1 - (embedding <=> query_embedding) as similarity
    from papers
    order by embedding <=> query_embedding
    limit match_count;
$$;

---------------------------------------------------------------
-- match_papers_filtered RPC function (with topic filter)
---------------------------------------------------------------
create or replace function match_papers_filtered(
    query_embedding vector(384),
    match_count     int default 5,
    topic_filter    text default null
)
returns table (
    id        uuid,
    title     text,
    content   text,
    source    text,
    topic     text,
    similarity float
)
language sql stable
as $$
    select
        id, title, content, source, topic,
        1 - (embedding <=> query_embedding) as similarity
    from papers
    where (topic_filter is null or topic = topic_filter)
    order by embedding <=> query_embedding
    limit match_count;
$$;
"""
