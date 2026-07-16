-- 
-- VoyageAI Database Schema Setup
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql/new)
-- 

-- 1. Create the Trips table
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  destination TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  trip_data JSONB NOT NULL,
  is_favorite BOOLEAN DEFAULT FALSE NOT NULL,
  is_shared BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;

-- 3. Define RLS Policies for Access Security

-- Select policy: User can read their own trips, or anyone can read a publicly shared trip
CREATE POLICY "Select Trips Access"
  ON public.trips FOR SELECT
  USING (
    auth.uid() = user_id 
    OR is_shared = true
  );

-- Insert policy: Authenticated users can insert their own trips
CREATE POLICY "Insert Trips Access"
  ON public.trips FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
  );

-- Update policy: Users can edit their own trips
CREATE POLICY "Update Trips Access"
  ON public.trips FOR UPDATE
  USING (
    auth.uid() = user_id
  );

-- Delete policy: Users can delete their own trips
CREATE POLICY "Delete Trips Access"
  ON public.trips FOR DELETE
  USING (
    auth.uid() = user_id
  );

-- 4. Automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_trips_updated_at
  BEFORE UPDATE ON public.trips
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
