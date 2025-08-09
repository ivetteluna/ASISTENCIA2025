-- Crear tabla de configuración
CREATE TABLE IF NOT EXISTS config (
  id SERIAL PRIMARY KEY,
  logo_url TEXT DEFAULT 'https://i.ibb.co/wz8XYtQ/NUEVO-LOGO.png',
  timezone TEXT DEFAULT 'America/Santo_Domingo',
  reminder_hour INTEGER DEFAULT 8,
  reminder_minute INTEGER DEFAULT 30,
  workdays INTEGER[] DEFAULT ARRAY[1,2,3,4,5],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de cursos
CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  level TEXT NOT NULL CHECK (level IN ('Inicial', 'Primario', 'Secundario')),
  grade TEXT NOT NULL,
  section TEXT NOT NULL,
  label TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('admin', 'docente')),
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  whatsapp TEXT,
  assigned_courses INTEGER[] DEFAULT ARRAY[]::INTEGER[],
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de asistencia
CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id),
  date DATE NOT NULL,
  hembras INTEGER NOT NULL DEFAULT 0 CHECK (hembras >= 0),
  varones INTEGER NOT NULL DEFAULT 0 CHECK (varones >= 0),
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(course_id, date)
);

-- Crear tabla de logs de recordatorios
CREATE TABLE IF NOT EXISTS reminder_logs (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  user_id INTEGER REFERENCES users(id),
  status TEXT NOT NULL CHECK (status IN ('sent', 'skipped', 'failed')),
  reason TEXT,
  provider_response TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar configuración inicial
INSERT INTO config (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
