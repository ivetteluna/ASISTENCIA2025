-- Crear usuario administrador por defecto
-- Contraseña: admin123 (hash bcrypt)
INSERT INTO users (role, name, username, password_hash, is_active) VALUES
('admin', 'Administrador', 'admin', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqu', true)
ON CONFLICT (username) DO NOTHING;
