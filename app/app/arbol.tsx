/**
 * Mi madroño: el árbol en grande y el camino de semilla a árbol florecido.
 *
 * Está pensado para leerse sin instrucciones: arriba el árbol de hoy con
 * Piko encima, abajo las seis etapas con cuántas sacuanjoches pide cada una,
 * y las que ya pasaron marcadas.
 */

import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Globo } from '../src/ui/components/Globo';
import { Pantalla } from '../src/ui/components/Pantalla';
import { Encabezado } from '../src/ui/components/Encabezado';
import { Follaje } from '../src/ui/components/Follaje';
import { Etiqueta, Pastilla } from '../src/ui/components/Piezas';
import { ArbolMadrono } from '../src/ui/arbol/ArbolMadrono';
import { ContadorSacuanjoches } from '../src/ui/arbol/ContadorSacuanjoches';
import { Flor } from '../src/ui/components/Flor';
import { MiniaturaArbol } from '../src/ui/arbol/MiniaturaArbol';
import { useProgreso } from '../src/features/progreso/store';
import {
  ETAPAS,
  SACUANJOCHES_BASE,
  SACUANJOCHES_MAX,
  etapaDe,
  lugarDePiko,
  nivelDe,
} from '../src/core/progress/arbol';
import { espacio, fuente, radio, texto } from '../src/ui/tokens';
import { crearEstilos, useColor } from '../src/ui/tema';

export default function Arbol() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const total = useProgreso((s) => s.estado.sacuanjoches);

  useEffect(() => {
    useProgreso.getState().recomputar();
  }, []);

  const actual = etapaDe(total);
  const nivel = nivelDe(total);

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Encabezado
          onVolver={() => router.back()}
          volver="Volver"
          antetitulo={`Nivel ${nivel} · ${actual.nombre}`}
          titulo="Mi madroño"
          derecha={<ContadorSacuanjoches total={total} />}
        />

        <View style={styles.cuerpo}>
          <View style={styles.cielo}>
            <Globo hacia="abajo" style={styles.globo}>
              {lugarDePiko(nivel)}
            </Globo>
            <ArbolMadrono sacuanjoches={total} ancho={240} />
            <Follaje capas={[{ color: color.hojaClara, alto: 26 }]} style={styles.follaje} />
          </View>

          <View style={styles.ciclo}>
            <Paso n="1" texto="Aprendé" />
            <Paso n="2" texto="Ganá sacuanjoches" />
            <Paso n="3" texto="Tu árbol crece" />
            <Paso n="4" texto="Piko sube" />
          </View>

          <Etiqueta style={styles.centrado}>{`Cada lección te da de ${SACUANJOCHES_BASE} a ${SACUANJOCHES_MAX} sacuanjoches`}</Etiqueta>

          <View style={styles.etapas}>
            {ETAPAS.map((e) => {
              const lograda = total >= e.desde;
              const esActual = e.id === actual.id;
              return (
                <View key={e.id} style={[styles.etapa, esActual && styles.etapaActual, !lograda && styles.etapaPendiente]}>
                  <View style={[styles.miniatura, !lograda && styles.bloqueada]}>
                    <MiniaturaArbol etapa={e.id} tam={52} />
                  </View>
                  <View style={styles.etapaTexto}>
                    <Text style={[styles.etapaNombre, !lograda && styles.textoBloqueado]}>{e.nombre}</Text>
                    <Text style={styles.etapaDesc}>{lograda ? e.descripcion : `Faltan ${e.desde - total}`}</Text>
                  </View>
                  {esActual ? (
                    <Pastilla fondo={color.verdePasto} tinta={color.verdeHondo}>
                      Hoy
                    </Pastilla>
                  ) : (
                    <View style={styles.umbral}>
                      <Flor tam={16} petalo={lograda ? color.verdePasto : color.bordeHondo} />
                      <Text style={styles.umbralTexto}>{e.desde}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </Pantalla>
  );
}

function Paso({ n, texto: t }: { n: string; texto: string }) {
  const styles = useEstilos();
  return (
    <View style={styles.paso}>
      <View style={styles.pasoNumero}>
        <Text style={styles.pasoNumeroTexto}>{n}</Text>
      </View>
      <Text style={styles.pasoTexto}>{t}</Text>
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { paddingBottom: espacio.xl },
  cuerpo: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.lg },
  centrado: { alignItems: 'center' },

  cielo: {
    alignItems: 'center',
    backgroundColor: color.nube,
    borderRadius: radio.xl,
    paddingTop: espacio.lg,
    overflow: 'hidden',
    gap: espacio.sm,
  },
  follaje: { alignSelf: 'stretch', marginTop: -18 },
  globo: { alignSelf: 'center', marginHorizontal: espacio.lg },

  ciclo: { flexDirection: 'row', gap: espacio.xs },
  paso: { flex: 1, alignItems: 'center', gap: espacio.xs },
  pasoNumero: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: color.verde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasoNumeroTexto: { fontFamily: fuente.titulo, fontSize: 15, color: color.verdePasto },
  pasoTexto: { ...texto.chico, color: color.tinta, textAlign: 'center' },

  etapas: { gap: 9 },
  etapa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    backgroundColor: color.blanco,
    borderRadius: radio.lg,
    paddingVertical: espacio.sm + 2,
    paddingHorizontal: espacio.md + 2,
  },
  etapaActual: { backgroundColor: color.aciertoFondo },
  etapaPendiente: { backgroundColor: color.papelHondo },
  miniatura: { backgroundColor: color.nube, borderRadius: radio.md - 4, padding: 4 },
  bloqueada: { opacity: 0.4 },
  etapaTexto: { flex: 1 },
  etapaNombre: { fontFamily: fuente.titulo, fontSize: 17, lineHeight: 21, color: color.grafito },
  textoBloqueado: { color: color.tintaSuave },
  etapaDesc: { ...texto.chico, color: color.tintaSuave },
  umbral: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  umbralTexto: { fontFamily: fuente.titulo, fontSize: 15, color: color.verde },
}));
