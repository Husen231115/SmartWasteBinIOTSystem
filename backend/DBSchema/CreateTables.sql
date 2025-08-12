-- Table: public.users
CREATE TABLE public.users (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    verified BOOLEAN DEFAULT FALSE,
    user_type CHARACTER VARYING(20),
    location CHARACTER VARYING(255),
    role CHARACTER VARYING
);

-- Table: public.bins
CREATE TABLE public.bins (
    id SERIAL PRIMARY KEY,
    location CHARACTER VARYING(255),
    assigned_employee_id INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Table: public.bin_data
CREATE TABLE public.bin_data (
    id SERIAL PRIMARY KEY,
    bin_id INTEGER REFERENCES public.bins(id) ON DELETE CASCADE,
    fill_level INTEGER,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Table: public.candidates
CREATE TABLE public.candidates (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    role TEXT,
    status TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    cv_url CHARACTER VARYING(255)
);
