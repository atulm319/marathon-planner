-- Create a table for marathon stats
CREATE TABLE IF NOT EXISTS marathon_stats (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id UUID DEFAULT auth.uid(),
    stats JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create a table for AI coach messages
CREATE TABLE IF NOT EXISTS coach_history (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id UUID DEFAULT auth.uid(),
    role TEXT NOT NULL, -- 'user' or 'bot'
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE marathon_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_history ENABLE ROW LEVEL SECURITY;

-- Allow public read for now (adjust as needed for privacy)
CREATE POLICY "Public read stats" ON marathon_stats FOR SELECT USING (true);
CREATE POLICY "Public insert stats" ON marathon_stats FOR INSERT WITH CHECK (true);
