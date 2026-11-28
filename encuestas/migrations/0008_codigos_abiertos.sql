-- Códigos abiertos: un mismo código para muchos, como el que va impreso en un
-- afiche o una imagen promocional (p. ej. GDG Managua en Bits & Builds). Las
-- tarjetas siguen siendo de un solo uso (usos_max NULL); un código abierto
-- tiene tope de usos y cada estudiante lo canjea una vez.
ALTER TABLE codigos ADD COLUMN usos_max INTEGER;

CREATE TABLE IF NOT EXISTS canjes_abiertos (
  codigo      TEXT NOT NULL REFERENCES codigos (codigo),
  alumno      TEXT NOT NULL,
  dispositivo TEXT NOT NULL,
  nombre      TEXT,
  canjeado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (codigo, alumno, dispositivo)
);
