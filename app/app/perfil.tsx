/**
 * El perfil del estudiante: su madroño, sus sacuanjoches y dónde va Piko.
 *
 * Todo sale del mismo log de eventos que el resto del progreso, así que lo
 * que se ve acá sobrevive a cerrar la app y viaja con el estudiante si juega
 * en la clase.
 */

import { useEffect, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Boton } from '../src/ui/components/Boton';
import { BarraProgreso } from '../src/ui/components/BarraProgreso';
import { Pantalla } from '../src/ui/components/Pantalla';
import { Encabezado } from '../src/ui/components/Encabezado';
import { Flor } from '../src/ui/components/Flor';
import { Etiqueta, Tarjeta } from '../src/ui/components/Piezas';
import { useTextos } from '../src/ui/textos/useTextos';
import { ArbolMadrono } from '../src/ui/arbol/ArbolMadrono';
import { useProgreso } from '../src/features/progreso/store';
import { useAulaCliente } from '../src/features/aula/cliente';
import { lugarDePiko, progresoEtapa, progresoNivel } from '../src/core/progress/arbol';
import { espacio, fuente, radio, texto } from '../src/ui/tokens';
import { CANCIONES } from '../content/canciones';
import { crearEstilos, useColor } from '../src/ui/tema';
import { logroPorId } from '../src/core/logros/catalogo';
import { resumenLogros } from '../src/core/logros/evaluar';
import { Insignia } from '../src/ui/logros/Insignia';

export default function Perfil() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { t } = useTextos();
  const estado = useProgreso((s) => s.estado);
  const nombre = useAulaCliente((s) => s.roster.find((r) => r.id === s.studentId)?.nombre ?? null);

  // Al abrir la app el estado arranca vacío: se lee lo guardado.
  useEffect(() => {
    useProgreso.getState().recomputar();
  }, []);

  const logros = useMemo(() => resumenLogros(estado), [estado]);
  // Los tres últimos que ganó, sin repetir los especiales (que van aparte).
  const ultimos = useMemo(
    () =>
      Object.entries(estado.logros)
        .sort(([, a], [, b]) => b - a)
        .map(([id]) => logroPorId(id))
        .filter((l) => l !== undefined && l.tipo !== 'especial')
        .slice(0, 3),
    [estado.logros],
  );

  const total = estado.sacuanjoches;
  const nivel = progresoNivel(total);
  const etapa = progresoEtapa(total);

  const inicial = (nombre ?? '').trim().charAt(0).toUpperCase();

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Encabezado onVolver={() => router.back()} volver={t('comun.volver')}>
          <View style={styles.yo}>
            {/* Sin foto ni nombre, Piko le pone una flor de sacuanjoche. */}
            <View style={styles.avatar}>
              {inicial ? <Text style={styles.inicial}>{inicial}</Text> : <Flor tam={46} petalo={color.papel} />}
            </View>
            <View style={styles.flex}>
              <Text style={styles.nombre}>{nombre ?? 'Mi perfil'}</Text>
              <Text style={styles.lugarCabecera}>
                Nivel {nivel.nivel} · {lugarDePiko(nivel.nivel)}
              </Text>
            </View>
          </View>
          <View style={styles.total}>
            <Text style={styles.totalNumero}>{total}</Text>
            <Text style={styles.totalTexto}>
              {total === 1 ? 'sacuanjoche\nrecolectado' : 'sacuanjoches\nrecolectados'}
            </Text>
            <View style={styles.flex} />
            <Flor tam={38} petalo={color.papel} />
          </View>
        </Encabezado>

        <View style={styles.cuerpo}>
          <Tarjeta onPress={() => router.push('/arbol')} style={styles.tarjeta} accessibilityLabel="Ver mi árbol">
            <View style={styles.cielo}>
              <ArbolMadrono sacuanjoches={total} ancho={130} />
            </View>
            <View style={styles.resumen}>
              <Text style={styles.etapaNombre}>Tu madroño: {etapa.etapa.nombre}</Text>
              <Text style={styles.ayuda}>
                {etapa.siguiente
                  ? `Con ${etapa.faltan} más llega a: ${etapa.siguiente.nombre}.`
                  : etapa.etapa.descripcion}
              </Text>
              <BarraProgreso valor={etapa.fraccion} tono={color.verdeHoja} />
              <Text style={styles.enlace}>Ver mi árbol ›</Text>
            </View>
          </Tarjeta>

          <View style={styles.bloque}>
            <View style={styles.filaEtiqueta}>
              <Etiqueta>Siguiente nivel</Etiqueta>
              <Text style={styles.cuenta}>
                {nivel.hasta === null ? 'Nivel máximo' : `${total} / ${nivel.hasta}`}
              </Text>
            </View>
            <BarraProgreso valor={nivel.fraccion} />
            <Text style={styles.ayuda}>
              {nivel.hasta === null
                ? '¡Piko llegó a la cima del madroño!'
                : `Faltan ${nivel.faltan} sacuanjoches para el nivel ${nivel.nivel + 1}.`}
            </Text>
          </View>

          <Tarjeta onPress={() => router.push('/logros')} style={styles.logros} accessibilityLabel={t('logros.titulo')}>
            <View style={styles.filaEtiqueta}>
              <Etiqueta>{t('logros.titulo')}</Etiqueta>
              <Text style={styles.cuenta}>›</Text>
            </View>
            <Text style={styles.trofeo}>🏆 {t('logros.desbloqueados', { n: logros.desbloqueados, total: logros.total })}</Text>
            {logros.especiales.length > 0 && (
              <View style={styles.especial}>
                {logros.especiales.map((l) => (
                  <Insignia key={l.id} logro={l} desbloqueado tam={56} />
                ))}
                <View style={styles.especialTexto}>
                  <Text style={styles.especialTitulo}>⭐ {t('logros.especial_desbloqueado')}</Text>
                  <Text style={styles.especialNombre}>{logros.especiales.map((l) => l.nombre).join(' · ')}</Text>
                </View>
              </View>
            )}
            {ultimos.length > 0 && (
              <View style={styles.ultimos}>
                {ultimos.map((l) => l && <Insignia key={l.id} logro={l} desbloqueado tam={52} />)}
                <Text style={styles.ayuda}>{t('logros.ultimos')}</Text>
              </View>
            )}
          </Tarjeta>

          <Etiqueta>Lo que llevás</Etiqueta>
          <View style={styles.datos}>
            <Dato valor={String(estado.lessons)} etiqueta="Lecciones" />
            <Dato valor={String(estado.xp)} etiqueta="XP total" />
            <Dato valor={String(estado.bestStreak)} etiqueta="Mejor racha" />
          </View>

          {CANCIONES.length > 0 && (
            <View style={styles.datos}>
              <Dato
                valor={`${CANCIONES.filter((c) => estado.cancionesCompletas.includes(c.id)).length}/${CANCIONES.length}`}
                etiqueta="Canciones completadas"
              />
            </View>
          )}

          <View style={styles.acciones}>
            <Boton ancho tono="bosque" onPress={() => router.push('/arbol')}>
              Ver mi árbol
            </Boton>
            <Boton ancho tono="papel" onPress={() => router.push('/mi-forma-de-aprender')}>
              {t('portada.mi_forma')}
            </Boton>
          </View>
        </View>
      </ScrollView>
    </Pantalla>
  );
}

function Dato({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  const styles = useEstilos();
  return (
    <View style={styles.dato}>
      <Text style={styles.datoValor}>{valor}</Text>
      <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { paddingBottom: espacio.xl },
  flex: { flex: 1, minWidth: 0 },
  yo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: color.verdePasto,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inicial: { fontFamily: fuente.titulo, fontSize: 36, color: color.verdeHondo },
  nombre: { ...texto.titulo, color: color.papel },
  lugarCabecera: { ...texto.chico, fontSize: 14, color: color.nube, marginTop: 4 },
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: espacio.lg + 4,
    backgroundColor: color.verdeHondo,
    borderRadius: radio.lg,
    paddingVertical: espacio.lg,
    paddingHorizontal: espacio.lg + 2,
  },
  totalNumero: { fontFamily: fuente.titulo, fontSize: 46, lineHeight: 50, color: color.verdePasto },
  totalTexto: { fontFamily: fuente.titulo, fontSize: 15, lineHeight: 19, color: color.papel },

  cuerpo: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.lg },
  tarjeta: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, padding: espacio.md + 2 },
  cielo: { backgroundColor: color.nube, borderRadius: radio.md, paddingTop: espacio.xs, overflow: 'hidden' },
  resumen: { flex: 1, gap: espacio.sm },
  etapaNombre: { fontFamily: fuente.titulo, fontSize: 18, lineHeight: 22, color: color.grafito },
  enlace: { fontFamily: fuente.titulo, fontSize: 14, color: color.verde },

  bloque: { gap: espacio.sm },
  filaEtiqueta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cuenta: { fontFamily: fuente.titulo, fontSize: 16, color: color.verde },
  ayuda: { ...texto.chico, color: color.tintaSuave },

  logros: { gap: espacio.sm, padding: espacio.lg },
  trofeo: { fontFamily: fuente.titulo, fontSize: 19, lineHeight: 24, color: color.grafito },
  especial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    backgroundColor: '#0B3D6E',
    borderRadius: radio.lg,
    padding: espacio.sm + 2,
  },
  especialTexto: { flex: 1 },
  especialTitulo: { ...texto.cuerpoFuerte, color: '#F4C542' },
  especialNombre: { ...texto.chico, color: '#FFFFFF' },
  ultimos: { flexDirection: 'row', alignItems: 'center', gap: espacio.sm },

  datos: { flexDirection: 'row', gap: espacio.md },
  dato: {
    flex: 1,
    backgroundColor: color.blanco,
    borderRadius: radio.lg,
    paddingVertical: espacio.md + 2,
    alignItems: 'center',
  },
  datoValor: { fontFamily: fuente.titulo, fontSize: 26, lineHeight: 30, color: color.verde },
  datoEtiqueta: { ...texto.chico, color: color.tintaSuave },

  acciones: { gap: espacio.md, marginTop: espacio.sm },
}));
