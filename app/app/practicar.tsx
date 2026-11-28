/**
 * Práctica en solitario.
 *
 * Funciona sin sala, sin maestro y sin ninguna red: es lo que un niño puede
 * abrir en su casa, y también el plan B si en la demo falla el hotspot.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Boton } from '../src/ui/components/Boton';
import { Pantalla } from '../src/ui/components/Pantalla';
import { Encabezado } from '../src/ui/components/Encabezado';
import { Etiqueta, Ficha, Pastilla, Tarjeta, Tramos } from '../src/ui/components/Piezas';
import { elegir } from '../src/ui/piko/frases';
import { useTextos } from '../src/ui/textos/useTextos';
import { esClave } from '../src/ui/textos/traducir';
import { aspectoLengua } from '../src/ui/lenguas';
import { Runner, type ResultadoRonda } from '../src/features/exercises/Runner';
import { FinRonda } from '../src/features/exercises/FinRonda';
import { useProgreso } from '../src/features/progreso/store';
import { ContadorSacuanjoches } from '../src/ui/arbol/ContadorSacuanjoches';
import type { Recompensa } from '../src/core/progress/arbol';
import { espacio, fuente, radio, texto } from '../src/ui/tokens';
import { PACKS } from '../content';
import { pickAdaptive, temasDe } from '../src/core/content/selector';
import { desdeDe, LANGS, type LangCode } from '../src/core/content/schema';
import { crearEstilos, useColor } from '../src/ui/tema';

const ITEMS_POR_RONDA = 8;

/** Las lenguas que se pueden aprender desde `desde`: las que tienen ejercicios. */
const conContenido = (desde: LangCode) => LANGS.filter((l) => temasDe(PACKS, l, desde).length > 0);

type Fase = 'elegir' | 'jugando' | 'resultado';

export default function Practicar() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const estado = useProgreso((s) => s.estado);
  const registrar = useProgreso((s) => s.registrar);
  const terminarLeccion = useProgreso((s) => s.terminarLeccion);

  // Lo guardado de otras veces: sin esto, al abrir la app se vería en cero.
  useEffect(() => {
    useProgreso.getState().recomputar();
  }, []);

  const [fase, setFase] = useState<Fase>('elegir');
  const [tema, setTema] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoRonda | null>(null);
  const [recompensa, setRecompensa] = useState<Recompensa | null>(null);

  const { t, frases, desde } = useTextos();
  const disponibles = useMemo(() => conContenido(desde), [desde]);
  const [elegida, setLang] = useState<LangCode>('eng');
  // Al cambiar la lengua de la app cambian las que se pueden aprender.
  const lang: LangCode = disponibles.includes(elegida) ? elegida : (disponibles[0] ?? elegida);
  const temas = useMemo(() => temasDe(PACKS, lang, desde), [lang, desde]);
  const nombreTema = (tema: string): string => {
    const clave = `tema.${tema}`;
    return esClave(clave) ? t(clave) : tema.charAt(0).toLocaleUpperCase() + tema.slice(1);
  };

  /** Lecciones hechas de cada tema, para los cinco tramos. */
  const avanceTema = (tema: string) => {
    const suyos = PACKS.filter((p) => p.lang === lang && desdeDe(p) === desde && p.theme === tema);
    const hechos = suyos.filter((p) => estado.packsDone.includes(p.id)).length;
    return { hechos, total: suyos.length };
  };

  const [items, setItems] = useState<ReturnType<typeof pickAdaptive>>([]);
  const empezar = useCallback(
    (elegido: string | null) => {
      const seleccion = pickAdaptive(PACKS, {
        lang,
        desde,
        themes: elegido ? [elegido] : undefined,
        count: ITEMS_POR_RONDA,
        state: estado,
      });
      if (seleccion.length === 0) return;
      setTema(elegido);
      setItems(seleccion);
      setFase('jugando');
    },
    [estado, lang, desde],
  );

  if (fase === 'jugando') {
    return (
      <Runner
        items={items.map((x) => x.item)}
        onResponder={(item, acerto, ms) => {
          const origen = items.find((x) => x.item.id === item.id);
          registrar(item, origen?.packId ?? 'desconocido', acerto, ms);
        }}
        onTerminar={(r) => {
          // La lección terminada queda en el log antes de mostrar nada: si la
          // app se cierra en la pantalla de resultado, las sacuanjoches ya están.
          setRecompensa(terminarLeccion(items.map((x) => x.item), r.aciertos));
          setResultado(r);
          setFase('resultado');
        }}
        onSalir={() => router.back()}
      />
    );
  }

  if (fase === 'resultado' && resultado) {
    const bien = resultado.aciertos / Math.max(1, resultado.respondidas) >= 0.7;
    const frase = recompensa?.crecioArbol
      ? elegir(frases('piko.arbol_crece'))
      : recompensa?.subioNivel
        ? elegir(frases('piko.subir_nivel'))
        : bien
          ? elegir(frases('piko.fin_bien'))
          : elegir(frases('piko.fin_normal'));
    return (
      <FinRonda
        sello={`Ronda terminada · ${tema ? nombreTema(tema) : t('practicar.todo_mezclado')}`}
        aciertos={resultado.aciertos}
        total={resultado.respondidas}
        frase={frase}
        recompensa={recompensa}
        onVerArbol={() => router.push('/arbol')}
        extra={
          <View style={styles.marcador}>
            <Dato valor={String(estado.xp)} etiqueta={t('comun.xp_total')} />
            <Dato valor={String(estado.bestStreak)} etiqueta={t('resultado.mejor_racha')} />
          </View>
        }
      >
        <Boton ancho tono="verde" onPress={() => empezar(tema)}>
          {t('resultado.otra_ronda')}
        </Boton>
        <View style={styles.dosBotones}>
          <Boton tono="hondo" style={styles.flex} onPress={() => setFase('elegir')}>
            {t('resultado.cambiar_tema')}
          </Boton>
          <Boton tono="claro" style={styles.flex} onPress={() => router.back()}>
            {t('comun.volver')}
          </Boton>
        </View>
      </FinRonda>
    );
  }

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Encabezado
          onVolver={() => router.back()}
          volver={t('comun.volver')}
          antetitulo={t('portada.practicar')}
          titulo={disponibles.length > 1 ? t('practicar.elegir_lengua') : t('practicar.elegir_tema')}
          derecha={<ContadorSacuanjoches total={estado.sacuanjoches} onPress={() => router.push('/perfil')} />}
        >
          <Text style={styles.datos}>
            {t('comun.xp_correctas', { xp: estado.xp, correctas: estado.correct, respondidas: estado.answered })}
          </Text>
        </Encabezado>

        <View style={styles.cuerpo}>
          {disponibles.length === 0 && <Text style={styles.sub}>{t('practicar.sin_contenido')}</Text>}

          {disponibles.length > 1 && (
            <View style={styles.lenguas}>
              {disponibles.map((l) => {
                const a = aspectoLengua(l, color);
                const activa = l === lang;
                return (
                  <Tarjeta
                    key={l}
                    onPress={() => setLang(l)}
                    fondo={activa ? color.blanco : color.blanco}
                    style={[styles.lengua, activa && { borderWidth: 3, borderColor: a.acento, padding: espacio.lg - 1 }]}
                    accessibilityLabel={t(`lengua.${l}`)}
                    accessibilityState={{ selected: activa }}
                  >
                    <Ficha fondo={a.acento} tinta={a.sobreAcento}>
                      {a.abrev}
                    </Ficha>
                    <View style={styles.flex}>
                      <Text style={styles.lenguaNombre}>{t(`lengua.${l}`)}</Text>
                      <Text style={styles.sub} numberOfLines={1}>
                        {a.donde}
                      </Text>
                    </View>
                    {activa ? (
                      <Pastilla fondo={color.aciertoFondo} tinta={color.verde}>
                        Elegida
                      </Pastilla>
                    ) : null}
                  </Tarjeta>
                );
              })}
            </View>
          )}

          <Etiqueta>{t('practicar.elegir_tema')}</Etiqueta>

          <Tarjeta onPress={() => empezar(null)} fondo={color.verde} style={styles.mezcla}>
            <Text style={styles.mezclaTexto}>{t('practicar.todo_mezclado')}</Text>
            <Text style={styles.mezclaFlecha}>›</Text>
          </Tarjeta>

          <View style={styles.temas}>
            {temas.map((tema) => {
              const { hechos, total } = avanceTema(tema);
              const tramos = total > 0 ? Math.round((hechos / total) * 5) : 0;
              return (
                <Tarjeta
                  key={tema}
                  onPress={() => empezar(tema)}
                  contenedor={styles.temaFuera}
                  style={styles.tema}
                  accessibilityLabel={nombreTema(tema)}
                >
                  <Text style={styles.temaNombre} numberOfLines={2}>
                    {nombreTema(tema)}
                  </Text>
                  <Tramos hechos={tramos} style={styles.tramos} />
                  <Text style={styles.temaAvance}>{hechos === 0 ? 'Sin empezar' : `${hechos} de ${total}`}</Text>
                </Tarjeta>
              );
            })}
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
  flex: { flex: 1 },
  datos: { ...texto.chico, color: color.menta, marginTop: espacio.sm },
  cuerpo: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.md },
  sub: { ...texto.chico, fontSize: 14, color: color.tintaSuave, marginTop: 3 },
  lenguas: { gap: espacio.md, marginBottom: espacio.sm },
  lengua: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radio.xl - 2 },
  lenguaNombre: { fontFamily: fuente.titulo, fontSize: 22, lineHeight: 26, color: color.grafito },
  mezcla: { flexDirection: 'row', alignItems: 'center', borderRadius: radio.lg, paddingVertical: espacio.lg },
  mezclaTexto: { flex: 1, fontFamily: fuente.titulo, fontSize: 18, color: color.papel },
  mezclaFlecha: { fontFamily: fuente.titulo, fontSize: 24, color: color.verdePasto },
  temas: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.md },
  temaFuera: { flexBasis: '46%', flexGrow: 1 },
  tema: { flex: 1, borderRadius: radio.lg, padding: 15 },
  temaNombre: { fontFamily: fuente.titulo, fontSize: 17, lineHeight: 21, color: color.grafito, minHeight: 42 },
  tramos: { marginTop: 10 },
  temaAvance: { ...texto.chico, fontSize: 12.5, color: color.tintaSuave, marginTop: 7 },

  marcador: { flexDirection: 'row', gap: espacio.md },
  dosBotones: { flexDirection: 'row', gap: 10 },
  dato: {
    flex: 1,
    backgroundColor: color.verdeHondo,
    borderRadius: radio.lg,
    paddingVertical: espacio.md,
    alignItems: 'center',
  },
  datoValor: { ...texto.titulo, color: color.verdePasto },
  datoEtiqueta: { ...texto.chico, color: color.menta },
}));
