/**
 * Unirse a la clase.
 *
 * Primero busca sola al maestro; si no lo encuentra, deja escribir la
 * dirección que el maestro tiene en pantalla. Después el estudiante toca su
 * propio nombre — no hay contraseñas ni cuentas, porque los niños de esta
 * aula no tienen correo.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Boton } from '../../src/ui/components/Boton';
import { Encabezado } from '../../src/ui/components/Encabezado';
import { Etiqueta } from '../../src/ui/components/Piezas';
import { Pantalla } from '../../src/ui/components/Pantalla';
import { espacio, fuente, radio, texto } from '../../src/ui/tokens';
import { useAulaCliente } from '../../src/features/aula/cliente';
import { buscarAnfitrion, ipValida } from '../../src/net/descubrir';
import { PUERTO_AULA } from '../../src/core/protocol/messages';
import { hayRed, redDelDispositivo, transporteDelDispositivo } from '../../src/net/transporte';
import { abrirBase, ultimoHost } from '../../src/db';
import { useTextos } from '../../src/ui/textos/useTextos';
import { crearEstilos, useColor } from '../../src/ui/tema';

export default function Unirse() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { conexion, roster, roomCode, studentId, rechazo } = useAulaCliente();
  const conectar = useAulaCliente((s) => s.conectar);
  const reclamar = useAulaCliente((s) => s.reclamar);
  const salir = useAulaCliente((s) => s.salir);
  const { t } = useTextos();

  const [buscando, setBuscando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [mostrarManual, setMostrarManual] = useState(false);
  const señal = useRef({ cancelado: false });

  const buscar = useCallback(async () => {
    if (!hayRed) {
      setMensaje(t('unirse.sin_red'));
      setBuscando(false);
      return;
    }

    señal.current = { cancelado: false };
    setBuscando(true);
    setMensaje(null);

    // Si ya jugó antes en esta aula, se prueba primero la última dirección.
    const { sql } = abrirBase();
    const conocida = ultimoHost(sql);
    let sinWifi = false;

    let encontrada: Awaited<ReturnType<typeof buscarAnfitrion>> = null;
    try {
      encontrada = await buscarAnfitrion(transporteDelDispositivo(), redDelDispositivo(), {
        conocidas: conocida ? [conocida] : [],
        señal: señal.current,
        onProgreso: (paso) => {
          if (paso === 'sin_wifi') sinWifi = true;
          setMensaje(
            t(
              paso === 'sin_wifi'
                ? 'unirse.sin_wifi'
                : paso === 'barrido'
                  ? 'unirse.revisando_red'
                  : 'unirse.buscando_maestro',
            ),
          );
        },
      });
    } catch {
      encontrada = null;
    }

    if (señal.current.cancelado) return;

    if (!encontrada) {
      setBuscando(false);
      setMensaje(t(sinWifi ? 'unirse.sin_wifi' : 'unirse.no_encontre'));
      setMostrarManual(true);
      return;
    }

    try {
      await conectar(encontrada.ip, encontrada.puerto);
    } catch {
      setMensaje(t('unirse.no_pude_entrar'));
      setMostrarManual(true);
    }
    setBuscando(false);
  }, [conectar, t]);

  useEffect(() => {
    if (conexion === 'suelto') void buscar();
    return () => {
      señal.current.cancelado = true;
    };
    // Sólo al montar: si se relanzara con cada cambio de conexión, un corte
    // de wifi dispararía búsquedas encimadas.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Con identidad reclamada, se pasa a la sala de juego.
  useEffect(() => {
    if (studentId) router.replace('/estudiante/jugar');
  }, [studentId, router]);

  const conectarManual = async () => {
    // Se acepta "192.168.43.1" y también "192.168.43.1:7331", tal como lo
    // muestra la pantalla del maestro.
    const [ipEscrita = '', puertoEscrito] = manual.trim().split(':');
    const puerto = puertoEscrito ? Number(puertoEscrito) : PUERTO_AULA;
    if (!ipValida(ipEscrita) || !(puerto > 0 && puerto < 65536)) {
      setMensaje(t('unirse.ip_invalida'));
      return;
    }
    setMensaje(null);
    try {
      await conectar(ipEscrita, puerto);
    } catch {
      setMensaje(t('unirse.sin_respuesta'));
    }
  };

  const conectado = conexion === 'conectado';
  const volver = () => {
    señal.current.cancelado = true;
    salir();
    router.back();
  };

  return (
    <Pantalla acolchado={false} arriba={color.cieloHondo}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Encabezado
          tono="cielo"
          onVolver={volver}
          volver={t('comun.volver')}
          antetitulo="Red del aula · sin internet"
          titulo={conectado ? 'Encontré el aula' : t('portada.unirme')}
        />

        <View style={styles.cuerpo}>
          {/* Buscar es una pantalla, no un spinner: barras de señal que laten. */}
          <View style={styles.senal}>
            <BarrasSenal buscando={buscando && !conectado} encontrado={conectado} />
            <Text style={styles.senalTexto}>
              {conectado ? t('unirse.entraste', { codigo: roomCode ?? '' }) : (mensaje ?? t('unirse.buscando_maestro'))}
            </Text>
            <Barrido activo={buscando && !conectado} />
          </View>

          {rechazo && (
            <View style={styles.aviso}>
              <Text style={styles.avisoTexto}>{rechazo}</Text>
            </View>
          )}

          {conectado ? (
            <View style={styles.grupo}>
              <Etiqueta>Tocá tu nombre</Etiqueta>
              <View style={styles.rejilla}>
                {roster.map((alumno) => (
                  <Pressable
                    key={alumno.id}
                    onPress={() => !alumno.tomado && reclamar(alumno.id)}
                    disabled={alumno.tomado}
                    style={({ pressed }) => [styles.alumno, alumno.tomado && styles.alumnoTomado, pressed && { transform: [{ scale: 0.97 }] }]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.alumnoNombre, alumno.tomado && styles.alumnoNombreTomado]}>{alumno.nombre}</Text>
                    {alumno.tomado && <Text style={styles.tomado}>{t('unirse.ya_esta_jugando')}</Text>}
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <Boton ancho tono="bosque" disabled={buscando} onPress={() => void buscar()}>
              {t(buscando ? 'unirse.buscando' : 'unirse.buscar_otra_vez')}
            </Boton>
          )}

          {!conectado && (
            <View style={styles.manual}>
              <Etiqueta>{mostrarManual ? t('unirse.escribi_direccion') : 'Si no aparece'}</Etiqueta>
              <View style={styles.manualFila}>
                <TextInput
                  value={manual}
                  onChangeText={setManual}
                  placeholder="192.168.43.1"
                  placeholderTextColor={color.tintaSuave}
                  keyboardType="numbers-and-punctuation"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.entrada}
                />
                <Pressable
                  onPress={() => void conectarManual()}
                  accessibilityRole="button"
                  accessibilityLabel={t('unirse.entrar')}
                  style={({ pressed }) => [styles.ir, pressed && { transform: [{ scale: 0.96 }] }]}
                >
                  <Text style={styles.irTexto}>{t('unirse.entrar')}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </Pantalla>
  );
}

const ALTOS = [16, 28, 40, 24, 34, 20, 30];

/** Barras de señal: laten mientras busca y se quedan quietas al encontrar. */
function BarrasSenal({ buscando, encontrado }: { buscando: boolean; encontrado: boolean }) {
  const color = useColor();
  const valores = useRef(ALTOS.map(() => new Animated.Value(1))).current;
  useEffect(() => {
    if (!buscando) {
      valores.forEach((v) => v.setValue(1));
      return;
    }
    const anim = Animated.parallel(
      valores.map((v, i) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(i * 90),
            Animated.timing(v, { toValue: 0.35, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
        ),
      ),
    );
    anim.start();
    return () => anim.stop();
  }, [buscando, valores]);
  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-end', height: 44 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {ALTOS.map((h, i) => (
        <Animated.View
          key={i}
          style={{ flex: 1, height: h, borderRadius: 4, backgroundColor: encontrado ? color.cieloHondo : color.cielo, opacity: valores[i] }}
        />
      ))}
    </View>
  );
}

/** La línea que recorre la pista mientras busca. */
function Barrido({ activo }: { activo: boolean }) {
  const color = useColor();
  const x = useRef(new Animated.Value(0)).current;
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    if (!activo) return;
    const anim = Animated.loop(Animated.timing(x, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }));
    anim.start();
    return () => anim.stop();
  }, [activo, x]);
  return (
    <View
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      style={{ marginTop: 10, height: 5, borderRadius: 3, backgroundColor: '#BBE0F5', overflow: 'hidden' }}
    >
      <Animated.View
        style={{
          width: '34%',
          height: '100%',
          borderRadius: 3,
          backgroundColor: color.cieloHondo,
          transform: [{ translateX: activo ? x.interpolate({ inputRange: [0, 1], outputRange: [-ancho * 0.34, ancho] }) : 0 }],
        }}
      />
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { flexGrow: 1, paddingBottom: espacio.xl },
  cuerpo: { flex: 1, paddingHorizontal: espacio.lg + 2, paddingTop: espacio.xl - 4, gap: espacio.lg + 2 },
  senal: { backgroundColor: color.nube, borderRadius: radio.xl - 2, padding: espacio.lg + 2, overflow: 'hidden' },
  senalTexto: { fontFamily: fuente.titulo, fontSize: 17, lineHeight: 22, color: color.grafito, marginTop: 14 },
  aviso: { backgroundColor: color.intentoFondo, borderRadius: radio.lg, padding: espacio.lg },
  avisoTexto: { ...texto.cuerpoFuerte, color: color.intentoTinta },

  grupo: { gap: 10 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  alumno: {
    backgroundColor: color.blanco,
    borderRadius: radio.md,
    paddingVertical: 15,
    paddingHorizontal: espacio.md,
    minHeight: 56,
    flexBasis: '46%',
    flexGrow: 1,
    justifyContent: 'center',
  },
  alumnoTomado: { backgroundColor: color.papelHondo },
  alumnoNombre: { fontFamily: fuente.titulo, fontSize: 16, lineHeight: 20, color: color.grafito },
  alumnoNombreTomado: { color: color.tintaSuave },
  tomado: { ...texto.chico, color: color.tintaSuave },

  manual: { marginTop: 'auto', backgroundColor: color.blanco, borderRadius: radio.xl - 2, padding: espacio.lg, gap: 10 },
  manualFila: { flexDirection: 'row', gap: 9 },
  entrada: {
    flex: 1,
    minWidth: 0,
    height: 54,
    fontFamily: fuente.cuerpoMedio,
    fontSize: 16,
    color: color.grafito,
    backgroundColor: color.papel,
    borderWidth: 2,
    borderColor: color.borde,
    borderRadius: radio.md,
    paddingHorizontal: 14,
  },
  ir: { height: 54, paddingHorizontal: espacio.lg, borderRadius: radio.md, backgroundColor: color.verde, alignItems: 'center', justifyContent: 'center' },
  irTexto: { fontFamily: fuente.titulo, fontSize: 16, color: color.papel },
}));
