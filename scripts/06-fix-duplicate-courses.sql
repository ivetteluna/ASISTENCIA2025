-- Eliminar cursos duplicados manteniendo solo uno de cada
DELETE FROM courses 
WHERE id NOT IN (
  SELECT MIN(id) 
  FROM courses 
  GROUP BY level, grade, section
);

-- Limpiar datos de asistencia huérfanos (si los hay)
DELETE FROM attendance 
WHERE course_id NOT IN (SELECT id FROM courses);

-- Verificar que no hay duplicados
SELECT level, grade, section, COUNT(*) as count
FROM courses 
GROUP BY level, grade, section 
HAVING COUNT(*) > 1;
