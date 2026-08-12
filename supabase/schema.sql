-- Create the moderators table
CREATE TABLE public.moderators (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    auth_code TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the users table
CREATE TABLE public.users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    -- Store full phone number including country code
    phone_number TEXT UNIQUE NOT NULL,
    name TEXT,
    address TEXT,
    date_of_birth DATE,
    created_by UUID REFERENCES public.moderators(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert the requested moderator authentication codes
INSERT INTO public.moderators (auth_code) VALUES ('hellouser1'), ('hellouser2'), ('hellouser3');

-- Set up Row Level Security (RLS)
ALTER TABLE public.moderators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policies (for this simple server-action app, we can allow the service role full access)
-- Note: When using Server Actions with the anon key, you would define stricter RLS policies here.
