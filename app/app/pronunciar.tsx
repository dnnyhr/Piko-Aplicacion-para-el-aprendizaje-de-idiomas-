/**
 * Decilo con Piko: el ejercicio de pronunciación del robot, en la app.
 *
 * Piko muestra una palabra en miskito, la dice, escucha al estudiante y
 * reacciona con el mismo oído del robot (`features/pronunciacion/oido.ts`).
 * Nunca dice «mal»: si no sale, muestra cómo es y nombra el sonido que costó.
 *
 * El oído corre en una PC y se alcanza por internet. Si no está encendido,
 * Piko sólo avisa que todavía están trabajando para que escuche sin internet.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Boton } from '../src/ui/components/Boton';
import { Encabezado } from '../src/ui/components/Encabezado';
import { Flor } from '../src/ui/components/Flor';
import { Follaje } from '../src/ui/components/Follaje';
import { Globo } from '../src/ui/components/Globo';
import { Pantalla } from '../src/ui/components/Pantalla';
import { Pastilla } from '../src/ui/components/Piezas';
import { CabezaPiko } from '../src/ui/piko/CabezaPiko';
import { PikoMascota } from '../src/ui/piko/PikoMascota';
import { callar, decir } from '../src/features/minijuegos/voz';
import { evaluarPronunciacion, oidoListo } from '../src/features/pronunciacion/oido';
import { useMicrofono } from '../src/features/pronunciacion/microfono';
import { useProgreso } from '../src/features/progreso/store';
import { respuestaDePiko, TODAVIA_NO_OFFLINE, type RespuestaPiko } from '../src/core/pronunciacion/respuesta';
import type { PalabraPronunciacion, ResultadoOido } from '../src/core/pronunciacion/tipos';
import { NIVELES_PRONUNCIACION, PALABRAS_PRONUNCIACION } from '../content/pronunciacion.gen';
import { espacio, fuente, radio, texto } from '../src/ui/tokens';
import { crearEstilos, useColor } from '../src/ui/tema';

const INTENTOS = 3;
const SEGUNDOS = 4;
const VOZ = 'es-US';

type Fase = 'revisando' | 'apagado' | 'sin_microfono' | 'lista' | 'diciendo' | 'escuchando' | 'evaluando' | 'respuesta';

/** Una palabra del nivel al azar, sin repetir la última. */
function otraDe(nivel: number, ultima: string | null): PalabraPronunciacion {
  const del = PALABRAS_PRONUNCIACION.filter((p) => p.nivel === nivel && p.id !== ultima);
  const lista = del.length ? del : PALABRAS_PRONUNCIACION;
  return lista[Math.floor(Math.random() * lista.length)] as PalabraPronunciacion;
}

export default function Pronunciar() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const microfono = useMicrofono();

  const [fase, setFase] = useState<Fase>('revisando');
  const [nivel, setNivel] = useState(1);
  const [palabra, setPalabra] = useState<PalabraPronunciacion>(() => otraDe(1, null));
  const [intento, setIntento] = useState(0);
  const [respuesta, setRespuesta] = useState<RespuestaPiko | null>(null);
  const [resultado, setResultado] = useState<ResultadoOido | null>(null);
  const [oyendo, setOyendo] = useState(false);
  const vivo = useRef(true);

  // ¿Está el oído? Se pregunta al abrir; sin él, no se graba nada.
  useEffect(() => {
    vivo.current = true;
    void oidoListo().then((ok) => vivo.current && setFase(ok ? 'lista' : 'apagado'));
    return () => {
      vivo.current = false;
      callar();
      microfono.cortar();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const decirLaPalabra = useCallback(
    (p: PalabraPronunciacion, antes?: string) =>
      new Promise<void>((listo) => {
        setFase('diciendo');
        decir([...(antes ? [{ texto: antes, lang: VOZ }] : []), { texto: p.voz, lang: VOZ }], () => listo());
      }),
    [],
  );

  const nueva = (n = nivel) => {
    const p = otraDe(n, palabra.id);
    setPalabra(p);
    setIntento(0);
    setRespuesta(null);
    setResultado(null);
    void decirLaPalabra(p, 'Di esta palabra:').then(() => vivo.current && setFase('lista'));
  };

  const escuchar = async () => {
    callar();
    if (!(await microfono.preparar())) return setFase('sin_microfono');
    setFase('escuchando');
    setOyendo(false);
    let g;
    try {
      g = await microfono.grabar({ maxSegundos: SEGUNDOS, alOirVoz: () => setOyendo(true) });
    } catch {
      return setFase('sin_microfono');
    }
    if (!vivo.current) return;
    setFase('evaluando');
    let r: ResultadoOido;
    try {
      r = await evaluarPronunciacion(g.wav, palabra.formas);
    } catch {
      // Se cayó el túnel o se apagó la PC a mitad de camino: el mismo aviso.
      if (vivo.current) setFase('apagado');
      return;
    }
    if (!vivo.current) return;
    const n = r.veredicto === 'silencio' ? intento : intento + 1;
    const dicho = respuestaDePiko(r, Math.max(n, 1), INTENTOS);
    setIntento(n);
    setResultado(r);
    setRespuesta(dicho);
    setFase('respuesta');

    if (r.veredicto === 'bien') {
      const progreso = useProgreso.getState();
      progreso.registrarHito('pronuncia-bien');
      if ((r.puntaje ?? 0) >= 0.9 && n === 1) progreso.registrarHito('pronuncia-perfecta');
    }
    // Lo dice en voz alta: elogio y la palabra, o aliento, la pista y la palabra.
    const voces = [{ texto: dicho.frase, lang: VOZ }];
    if (dicho.tono !== 'silencio') {
      if (dicho.pistaEnVoz) voces.push({ texto: dicho.pistaEnVoz, lang: VOZ });
      voces.push({ texto: palabra.voz, lang: VOZ });
    }
    decir(voces);
  };

  const termino = respuesta && (respuesta.tono === 'bien' || intento >= INTENTOS);
  const ocupado = fase === 'diciendo' || fase === 'escuchando' || fase === 'evaluando';

  // ─────────────────────────────────────────────── sin oído: sólo el aviso
  if (fase === 'apagado' || fase === 'sin_microfono') {
    return (
      <Pantalla acolchado={false} fondo={color.verdePasto} arriba={color.verde}>
        <View style={styles.aviso}>
          <Encabezado onVolver={() => router.back()} volver="Volver" antetitulo="Decilo con Piko" titulo="Piko todavía no escucha" />
          <View style={styles.avisoCuerpo}>
            <Globo hacia="abajo" style={styles.avisoGlobo}>
              {fase === 'apagado' ? TODAVIA_NO_OFFLINE : 'Para escucharte, Piko necesita el micrófono. Pedile a alguien que te ayude a darle permiso.'}
            </Globo>
          </View>
          <View style={styles.escena}>
            <Follaje
              capas={[
                { color: color.verde, alto: 44, base: 60 },
                { color: color.verdePasto, alto: 70 },
              ]}
              style={styles.follaje}
            />
            <PikoMascota estado="pensando" tam={200} style={styles.pikoAviso} />
          </View>
        </View>
      </Pantalla>
    );
  }

  return (
    <Pantalla acolchado={false} fondo={color.verdeHondo} arriba={color.verdeHondo}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.arriba}>
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button">
            <Text style={styles.volver}>‹ Volver</Text>
          </Pressable>
          <Pastilla fondo={color.verde} tinta={color.verdePasto}>
            Miskito · Decilo con Piko
          </Pastilla>
        </View>

        <View style={styles.niveles} accessibilityRole="radiogroup">
          {[1, 2, 3].map((n) => (
            <Pressable
              key={n}
              disabled={ocupado}
              onPress={() => {
                setNivel(n);
                nueva(n);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: n === nivel }}
              style={[styles.nivel, n === nivel && styles.nivelElegido]}
            >
              <Text style={[styles.nivelTexto, n === nivel && styles.nivelTextoElegido]}>{NIVELES_PRONUNCIACION[n] ?? n}</Text>
            </Pressable>
          ))}
        </View>

        {fase === 'revisando' ? (
          <View style={styles.revisando}>
            <ActivityIndicator color={color.verdePasto} />
            <Text style={styles.revisandoTexto}>Piko está parando la oreja…</Text>
          </View>
        ) : (
          <>
            <View style={styles.tarjeta}>
              <Text style={styles.consigna}>Di esta palabra</Text>
              <Text style={styles.palabra}>{palabra.forma}</Text>
              <Text style={styles.significa}>{palabra.es}</Text>
              <View style={styles.intentos} accessibilityLabel={`Intento ${Math.min(intento + 1, INTENTOS)} de ${INTENTOS}`}>
                {Array.from({ length: INTENTOS }, (_, i) => (
                  <View key={i} style={[styles.punto, { backgroundColor: i < intento ? color.pico : color.papelHondo }]} />
                ))}
              </View>
            </View>

            <View style={styles.cabeza}>
              <CabezaPiko
                tam={120}
                sonando={fase === 'diciendo'}
                onPress={() => !ocupado && void decirLaPalabra(palabra).then(() => vivo.current && setFase(respuesta ? 'respuesta' : 'lista'))}
                leyenda={fase === 'diciendo' ? 'Piko la dice…' : 'Tocá a Piko para oírla'}
              />
            </View>

            {respuesta && fase === 'respuesta' && (
              <View style={[styles.respuesta, { backgroundColor: respuesta.tono === 'bien' ? color.aciertoFondo : color.intentoFondo }]}>
                <View style={styles.respuestaFila}>
                  {respuesta.tono === 'bien' && <Flor tam={26} petalo={color.acierto} />}
                  <Text style={styles.respuestaFrase}>{respuesta.frase}</Text>
                </View>
                {respuesta.pista && <Text style={styles.respuestaPista}>{respuesta.pista}</Text>}
                {resultado?.oyo ? <Text style={styles.respuestaOyo}>Piko oyó: «{resultado.oyo}»</Text> : null}
                {resultado?.letras && resultado.letras.length > 0 && (
                  <View style={styles.letras} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    {resultado.letras
                      .filter((l) => l.letra !== '|')
                      .map((l, i) => (
                        <View key={i} style={styles.letra}>
                          <View style={styles.barraFondo}>
                            <View
                              style={[
                                styles.barra,
                                {
                                  height: `${Math.max(8, l.seguridad * 100)}%`,
                                  backgroundColor: !l.cuenta ? color.bordeHondo : l.seguridad >= 0.5 ? color.acierto : color.intento,
                                },
                              ]}
                            />
                          </View>
                          <Text style={styles.letraTexto}>{l.letra}</Text>
                        </View>
                      ))}
                  </View>
                )}
              </View>
            )}

            <View style={styles.pie}>
              {termino ? (
                <Boton ancho tono="copete" onPress={() => nueva()}>
                  Otra palabra
                </Boton>
              ) : (
                <BotonMicrofono fase={fase} oyendo={oyendo} onPress={() => void escuchar()} />
              )}
              {!termino && intento > 0 && !ocupado && (
                <Boton ancho tono="claro" onPress={() => nueva()}>
                  Probar con otra
                </Boton>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </Pantalla>
  );
}

/** El botón grande del micrófono: late mientras escucha. */
function BotonMicrofono({ fase, oyendo, onPress }: { fase: Fase; oyendo: boolean; onPress: () => void }) {
  const styles = useEstilos();
  const color = useColor();
  const late = useRef(new Animated.Value(1)).current;
  const escuchando = fase === 'escuchando';
  useEffect(() => {
    if (!escuchando) {
      late.setValue(1);
      return;
    }
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(late, { toValue: 0.55, duration: 600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(late, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [escuchando, late]);

  const etiqueta =
    fase === 'escuchando'
      ? oyendo
        ? 'Te escucho…'
        : 'Decila ahora'
      : fase === 'evaluando'
        ? 'Piko está pensando…'
        : fase === 'diciendo'
          ? 'Escuchá a Piko'
          : 'Tocá y decila';
  const habilitado = fase === 'lista' || fase === 'respuesta';

  return (
    <Pressable
      onPress={habilitado ? onPress : undefined}
      disabled={!habilitado}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={({ pressed }) => [styles.micro, !habilitado && !escuchando && styles.microApagado, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      <View style={[styles.microBoton, { backgroundColor: escuchando ? color.copete : color.verdePasto }]}>
        {fase === 'evaluando' ? (
          <ActivityIndicator color={color.verdeHondo} />
        ) : (
          <Animated.View style={[styles.microIcono, { opacity: late, borderRadius: escuchando ? 6 : 13 }]} />
        )}
      </View>
      <Text style={styles.microTexto}>{etiqueta}</Text>
    </Pressable>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { flexGrow: 1, paddingHorizontal: espacio.lg + 2, paddingBottom: espacio.xl, gap: espacio.md },
  arriba: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: espacio.lg },
  volver: { fontFamily: fuente.cuerpoMedio, fontSize: 14, color: color.menta },

  niveles: { flexDirection: 'row', gap: espacio.sm, marginTop: espacio.xs },
  nivel: { flex: 1, minHeight: 44, borderRadius: radio.md - 2, backgroundColor: color.verde, alignItems: 'center', justifyContent: 'center' },
  nivelElegido: { backgroundColor: color.papel },
  nivelTexto: { fontFamily: fuente.titulo, fontSize: 15, color: color.menta },
  nivelTextoElegido: { color: color.grafito },

  revisando: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espacio.md, minHeight: 300 },
  revisandoTexto: { fontFamily: fuente.titulo, fontSize: 16, color: color.menta },

  tarjeta: { backgroundColor: color.papel, borderRadius: radio.xl, padding: espacio.xl - 2, alignItems: 'center' },
  consigna: { ...texto.sello, color: color.tintaSuave },
  palabra: { ...texto.display, fontSize: 44, lineHeight: 50, color: color.grafito, marginTop: espacio.sm, textAlign: 'center' },
  significa: { ...texto.cuerpo, color: color.tintaSuave, marginTop: 2 },
  intentos: { flexDirection: 'row', gap: 6, marginTop: espacio.md },
  punto: { width: 10, height: 10, borderRadius: 5 },

  cabeza: { alignItems: 'center', paddingTop: espacio.xs },

  respuesta: { borderRadius: radio.xl, padding: espacio.lg, gap: 6 },
  respuestaFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  respuestaFrase: { ...texto.subtitulo, color: color.grafito, flexShrink: 1 },
  respuestaPista: { fontFamily: fuente.titulo, fontSize: 22, color: color.grafito },
  respuestaOyo: { ...texto.chico, color: color.tinta },
  letras: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  letra: { alignItems: 'center', width: 22 },
  barraFondo: { width: 10, height: 34, borderRadius: 5, backgroundColor: 'rgba(0,0,0,0.06)', justifyContent: 'flex-end', overflow: 'hidden' },
  barra: { width: '100%', borderRadius: 5 },
  letraTexto: { fontFamily: fuente.titulo, fontSize: 14, color: color.grafito, marginTop: 2 },

  pie: { marginTop: 'auto', gap: 4, paddingTop: espacio.md },
  micro: { alignItems: 'center', gap: espacio.sm },
  microApagado: { opacity: 0.6 },
  microBoton: { width: 88, height: 88, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  microIcono: { width: 26, height: 26, backgroundColor: color.verdeHondo },
  microTexto: { fontFamily: fuente.titulo, fontSize: 16, color: color.papel },

  aviso: { flex: 1, backgroundColor: color.verdeHondo },
  avisoCuerpo: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: espacio.xl, paddingBottom: espacio.md },
  avisoGlobo: { alignSelf: 'stretch' },
  escena: { height: 270, justifyContent: 'flex-end' },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  pikoAviso: { alignSelf: 'center', marginBottom: 14 },
}));
