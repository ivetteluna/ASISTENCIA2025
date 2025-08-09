-- Agregar campo para contraseña en texto plano (solo para administradores)
ALTER TABLE users ADD COLUMN IF NOT EXISTS plain_password TEXT;

-- Actualizar el usuario admin con contraseña visible
UPDATE users 
SET plain_password = 'admin123' 
WHERE username = 'admin';
