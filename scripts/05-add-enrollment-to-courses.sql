-- Agregar campos de matrícula a la tabla de cursos
ALTER TABLE courses ADD COLUMN IF NOT EXISTS matricula_hembras INTEGER DEFAULT 0;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS matricula_varones INTEGER DEFAULT 0;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Actualizar algunos cursos con datos de ejemplo
UPDATE courses SET 
  matricula_hembras = CASE 
    WHEN level = 'Inicial' THEN 15
    WHEN level = 'Primario' THEN 20
    WHEN level = 'Secundario' THEN 25
    ELSE 20
  END,
  matricula_varones = CASE 
    WHEN level = 'Inicial' THEN 15
    WHEN level = 'Primario' THEN 20
    WHEN level = 'Secundario' THEN 25
    ELSE 20
  END,
  updated_at = NOW();
