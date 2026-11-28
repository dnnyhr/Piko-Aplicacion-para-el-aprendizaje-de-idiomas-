/**
 * El panel del maestro.
 *
 * Todo lo que necesita ver de un vistazo: el código de la sala, cuántos se
 * conectaron, y quién va atrasado — un punto de color por estudiante, sin
 * gráficas ni porcentajes que nadie va a leer con treinta niños hablando.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Boton } from '../../src/ui/components/Boton';
import { Pantalla } from '../../src/ui/components/Pantalla';
import { Encabezado } from '../../src/ui/components/Encabezado';
import { Etiqueta } from '../../src/ui/components/Piezas';
import { color, espacio, fuente, radio, texto } from '../../src/ui/tokens';
import { useAnfitrion } from '../../src/features/aula/anfitrion';
import { abrirBase, guardarRoster, leerRoster } from '../../src/db';
import { PACKS } from '../../content';
import { PUERTO_AULA, type PresetSummary } from '../../src/core/protocol/messages';
import type { Semaforo } from '../../src/core/progress/rezago';
import { useTextos } from '../../src/ui/textos/useTextos';
import { crearEstilos, useColor } from '../../src/ui/tema';

const PRESET_BASE: PresetSummary = {
  id: 'base',
  nombre: 'Inglés · todos los temas',
  lang: 'eng',
  themes: [],
  difficulty: 1,
  count: 8,
};

/** Lista de ejemplo, para poder abrir una sala sin haber importado nada. */
const EJEMPLO = [
  'Ana', 'Beto', 'Carla', 'Dario', 'Elena', 'Fabio',
  'Gabi', 'Hugo', 'Ivania', 'Josué', 'Karla', 'Luis',
];

/**
 * La única pantalla de toda la app donde el rojo está permitido, porque no lo
 * ve el niño: le dice al maestro a quién ir a ayudar.
 */
const LUZ: Record<Semaforo, string> = {
  rojo: color.alerta,
  ambar: color.pico,
  verde: color.verdePasto,
};

export default function PanelMaestro() {
  const styles = useEstilos();
  const tinta = useColor();
  const router = useRouter();
  const { abierta, abriendo, error, roomCode, ips, conectados, sesion, semaforo } = useAnfitrion();
  const abrir = useAnfitrion((s) => s.abrir);
  const iniciarRonda = useAnfitrion((s) => s.iniciarRonda);
  const terminarRonda = useAnfitrion((s) => s.terminarRonda);
  const cerrar = useAnfitrion((s) => s.cerrar);
  const { t } = useTextos();

  const [roster, setRoster] = useState(() => leerRoster(abrirBase().sql));

  const nombres = useMemo(
    () => new Map(roster.map((a) => [a.id, a.nombre])),
    [roster],
  );

  const sembrarEjemplo = () => {
    const { sql } = abrirBase();
    guardarRoster(
      sql,
      EJEMPLO.map((nombre, i) => ({
        id: `demo-${i + 1}`,
        nombre,
        avatar: i % 6,
        grado: null,
      })),
    );
    setRoster(leerRoster(sql));
  };

  useEffect(() => () => void 0, []);

  const enRonda = sesion?.fase === 'ronda';

  const oscuro = abierta;

  return (
    <Pantalla acolchado={false} arriba={tinta.verdeHondo} fondo={oscuro ? tinta.verdeHondo : tinta.papel}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Encabezado
          tono="hondo"
          onVolver={() => router.back()}
          volver="Salir del modo maestro"
          antetitulo={
            abierta
              ? t(conectados === 1 ? 'maestro.conectado' : 'maestro.conectados', { n: conectados })
              : t('maestro.sala_cerrada')
          }
          titulo={t('maestro.titulo')}
        >
          {abierta && (
            <View style={styles.sala}>
              <View style={styles.flex}>
                <Text style={styles.etiquetaSala}>{t('maestro.codigo')}</Text>
                <Text style={styles.codigo}>{roomCode}</Text>
              </View>
              <View style={styles.conectados}>
                <Text style={styles.conectadosNumero}>{conectados}</Text>
                <Text style={styles.conectadosTexto}>de {roster.length} conectados</Text>
              </View>
            </View>
          )}
        </Encabezado>

        <View style={styles.cuerpo}>
          {!abierta && (
            <View style={styles.aviso}>
              <Text style={styles.avisoTitulo}>{t('maestro.antes_de_abrir')}</Text>
              <Text style={styles.avisoTexto}>
                {t('maestro.aviso_1')}
                <Text style={styles.negrita}>{t('maestro.aviso_negrita')}</Text>
                {t('maestro.aviso_2')}
              </Text>
            </View>
          )}

          {error && (
            <View style={styles.error}>
              <Text style={styles.errorTexto}>{error}</Text>
            </View>
          )}

          {abierta && (
            <>
              <Text style={styles.ip}>
                {ips.length > 0
                  ? t('maestro.si_no_encuentra', { direccion: ips.map((ip) => `${ip}:${PUERTO_AULA}`).join('  ·  ') })
                  : t('maestro.sin_hotspot')}
              </Text>
              <View style={styles.leyenda}>
                {(['verde', 'ambar', 'rojo'] as const).map((k) => (
                  <View key={k} style={styles.leyendaItem}>
                    <View style={[styles.puntoChico, { backgroundColor: LUZ[k] }]} />
                    <Text style={styles.leyendaTexto}>{t(`maestro.ritmo_${k}`)}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {roster.length === 0 ? (
            <View style={styles.vacio}>
              <Text style={[styles.vacioTexto, oscuro && styles.textoClaro]}>{t('maestro.sin_lista')}</Text>
              <Boton ancho tono="papel" onPress={sembrarEjemplo}>
                {t('maestro.usar_ejemplo')}
              </Boton>
            </View>
          ) : (
            <View style={styles.lista}>
              <Etiqueta tinta={oscuro ? tinta.verdePasto : undefined}>
                {enRonda ? t('comun.como_va_la_clase') : t('maestro.en_la_lista', { n: roster.length })}
              </Etiqueta>

              <View style={[styles.caja, oscuro && styles.cajaOscura]}>
                {semaforo.length > 0
                  ? semaforo.map((fila, i) => (
                      <View key={fila.studentId} style={[styles.fila, i > 0 && (oscuro ? styles.separaOscuro : styles.separa)]}>
                        <PuntoVivo tinta={LUZ[fila.semaforo]} late={fila.semaforo === 'rojo'} />
                        <View style={styles.nombreCaja}>
                          <Text style={[styles.nombre, oscuro && styles.textoClaro]}>{nombres.get(fila.studentId) ?? fila.studentId}</Text>
                          <Text style={[styles.ritmo, oscuro && styles.textoMenta]}>{t(`maestro.ritmo_${fila.semaforo}`)}</Text>
                        </View>
                        <Text style={[styles.cuenta, oscuro && styles.textoMenta]}>
                          {fila.correct}/{fila.answered}
                        </Text>
                      </View>
                    ))
                  : roster.map((a, i) => (
                      <View key={a.id} style={[styles.fila, i > 0 && (oscuro ? styles.separaOscuro : styles.separa)]}>
                        <View style={[styles.punto, { backgroundColor: oscuro ? tinta.tintaBosque : tinta.bordeHondo }]} />
                        <Text style={[styles.nombre, oscuro && styles.textoClaro]}>{a.nombre}</Text>
                        <Text style={[styles.cuenta, oscuro && styles.textoMenta]}>—</Text>
                      </View>
                    ))}
              </View>
            </View>
          )}

          <View style={styles.acciones}>
            {!abierta ? (
              <Boton
                ancho
                tono="copete"
                disabled={abriendo || roster.length === 0}
                onPress={() =>
                  abrir({
                    packs: PACKS,
                    roster: roster.map((a) => ({ id: a.id, nombre: a.nombre, avatar: a.avatar })),
                    preset: PRESET_BASE,
                  })
                }
              >
                {t(abriendo ? 'maestro.abriendo' : 'maestro.abrir')}
              </Boton>
            ) : enRonda ? (
              <Boton ancho tono="pico" onPress={terminarRonda}>
                {t('maestro.terminar_ronda')}
              </Boton>
            ) : (
              <Boton ancho tono="verde" onPress={() => iniciarRonda({ count: 8, duracionMs: 300_000 })}>
                {t('maestro.empezar_ronda')}
              </Boton>
            )}

            {abierta && (
              <Boton ancho tono="bosque" onPress={() => void cerrar()}>
                {t('maestro.cerrar')}
              </Boton>
            )}
          </View>
        </View>
      </ScrollView>
    </Pantalla>
  );
}

/** Los rojos laten suave, para que se encuentren de reojo entre los pupitres. */
function PuntoVivo({ tinta, late }: { tinta: string; late: boolean }) {
  const styles = useEstilos();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!late) {
      v.setValue(1);
      return;
    }
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 0.35, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [late, v]);
  return <Animated.View style={[styles.punto, { backgroundColor: tinta, opacity: v }]} />;
}

const useEstilos = crearEstilos((color) => ({
  contenido: { flexGrow: 1, paddingBottom: espacio.xl },
  flex: { flex: 1 },
  cuerpo: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.lg },

  sala: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    marginTop: espacio.lg,
    backgroundColor: color.verde,
    borderRadius: radio.lg,
    padding: espacio.lg,
  },
  etiquetaSala: { ...texto.etiqueta, color: color.verdePasto },
  codigo: { fontFamily: fuente.titulo, fontSize: 40, lineHeight: 46, letterSpacing: 5, color: color.papel },
  conectados: { alignItems: 'flex-end' },
  conectadosNumero: { fontFamily: fuente.titulo, fontSize: 30, lineHeight: 34, color: color.verdePasto },
  conectadosTexto: { ...texto.chico, fontSize: 11.5, color: color.nube },
  ip: { ...texto.chico, color: color.menta },
  leyenda: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacio.lg,
    backgroundColor: color.verde,
    borderRadius: radio.md,
    paddingVertical: espacio.md,
    paddingHorizontal: 14,
  },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  puntoChico: { width: 9, height: 9, borderRadius: 5 },
  leyendaTexto: { ...texto.chico, fontSize: 12.5, color: color.nube },

  aviso: { backgroundColor: color.nube, borderRadius: radio.xl - 2, padding: espacio.lg + 2, gap: espacio.xs },
  avisoTitulo: { fontFamily: fuente.titulo, fontSize: 17, color: color.tintaCielo },
  avisoTexto: { ...texto.cuerpo, fontSize: 15, color: color.tintaCielo },
  negrita: { fontFamily: 'NunitoSans_700Bold' },
  error: { backgroundColor: color.intentoFondo, borderRadius: radio.lg, padding: espacio.lg },
  errorTexto: { ...texto.cuerpoFuerte, color: color.intentoTinta },

  vacio: { gap: espacio.md, alignItems: 'center' },
  vacioTexto: { ...texto.cuerpo, color: color.tintaSuave, textAlign: 'center' },

  lista: { gap: 10 },
  caja: { backgroundColor: color.blanco, borderRadius: radio.lg, paddingHorizontal: 14, paddingVertical: 4 },
  cajaOscura: { backgroundColor: color.verde },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11 },
  separa: { borderTopWidth: 1, borderTopColor: color.papelHondo },
  separaOscuro: { borderTopWidth: 1, borderTopColor: color.ranura },
  punto: { width: 11, height: 11, borderRadius: 6 },
  nombreCaja: { flex: 1 },
  ritmo: { ...texto.chico, fontSize: 12, color: color.tintaSuave },
  nombre: { fontFamily: fuente.cuerpoMedio, fontSize: 15.5, lineHeight: 20, color: color.grafito, flex: 1 },
  cuenta: { ...texto.chico, color: color.tintaSuave },
  textoClaro: { color: color.papel },
  textoMenta: { color: color.menta },

  acciones: { gap: 10, marginTop: espacio.sm },
}));
