/**
 * Minijuegos: juegos cortos con las palabras de las lecciones.
 *
 * La lista sale de `src/features/minijuegos/catalogo.ts`: un juego nuevo se
 * suma ahí y aparece acá solo.
 */

import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Encabezado } from '../../src/ui/components/Encabezado';
import { Follaje } from '../../src/ui/components/Follaje';
import { Pastilla, Tarjeta } from '../../src/ui/components/Piezas';
import { Globo } from '../../src/ui/components/Globo';
import { Pantalla } from '../../src/ui/components/Pantalla';
import { PikoMascota } from '../../src/ui/piko/PikoMascota';
import { ContadorSacuanjoches } from '../../src/ui/arbol/ContadorSacuanjoches';
import { useTextos } from '../../src/ui/textos/useTextos';
import { useProgreso } from '../../src/features/progreso/store';
import { MINIJUEGOS } from '../../src/features/minijuegos/catalogo';
import { espacio, radio, texto } from '../../src/ui/tokens';
import { crearEstilos, useColor } from '../../src/ui/tema';

export default function Minijuegos() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { t } = useTextos();
  const sacuanjoches = useProgreso((s) => s.estado.sacuanjoches);

  useEffect(() => {
    useProgreso.getState().recomputar();
  }, []);

  /** Cada juego con su color, como las casas pintadas: se reconoce antes de leer. */
  const acentos = [
    { suave: color.nube, acento: color.cieloHondo },
    { suave: color.intentoFondo, acento: color.pico },
    { suave: color.copeteSuave, acento: color.copete },
    { suave: color.coralSuave, acento: color.coral },
  ];

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.pagina} showsVerticalScrollIndicator={false}>
        <Encabezado
          onVolver={() => router.back()}
          volver={t('comun.volver')}
          antetitulo="Juegos de la Costa"
          titulo={t('minijuegos.titulo')}
          derecha={<ContadorSacuanjoches total={sacuanjoches} onPress={() => router.push('/perfil')} />}
        />

        <View style={styles.contenido}>
          <View style={styles.saludo}>
            <Follaje capas={[{ color: color.hojaClara, alto: 28 }]} style={styles.follaje} />
            <PikoMascota estado="saludando" tam={120} />
            <Globo style={styles.globo}>{t('minijuegos.sub')}</Globo>
          </View>

          {MINIJUEGOS.map((juego, i) => {
            const a = acentos[i % acentos.length] as (typeof acentos)[number];
            return (
              <Tarjeta key={juego.id} onPress={() => router.push(juego.ruta as Href)} style={styles.tarjeta} accessibilityLabel={t(juego.nombre)}>
                <View style={[styles.icono, { backgroundColor: a.suave }]}>
                  <juego.Icono tam={64} />
                </View>
                <View style={styles.textos}>
                  <Text style={styles.nombre}>{t(juego.nombre)}</Text>
                  <Text style={styles.descripcion}>{t(juego.descripcion)}</Text>
                  <Pastilla fondo={a.suave} tinta={color.grafito} punto={a.acento} style={styles.jugar}>
                    {t('minijuegos.jugar')}
                  </Pastilla>
                </View>
              </Tarjeta>
            );
          })}

          <Text style={styles.pronto}>{t('minijuegos.pronto')}</Text>
        </View>
      </ScrollView>
    </Pantalla>
  );
}

const useEstilos = crearEstilos((color) => ({
  pagina: { flexGrow: 1, paddingBottom: espacio.xl },
  contenido: { gap: espacio.md + 2, paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2 },
  saludo: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: color.nube,
    borderRadius: radio.xl,
    paddingTop: espacio.lg,
    paddingHorizontal: espacio.md,
    overflow: 'hidden',
  },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  globo: { flex: 1, marginLeft: espacio.sm, marginBottom: espacio.xl + 8 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', gap: espacio.lg, padding: espacio.lg },
  icono: { width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  textos: { flex: 1, gap: 4 },
  nombre: { ...texto.subtitulo, fontSize: 21, lineHeight: 25, color: color.grafito },
  descripcion: { ...texto.cuerpo, fontSize: 14.5, lineHeight: 20, color: color.tintaSuave },
  jugar: { marginTop: 6 },
  pronto: { ...texto.chico, color: color.tintaSuave, textAlign: 'center', marginTop: espacio.sm },
}));
