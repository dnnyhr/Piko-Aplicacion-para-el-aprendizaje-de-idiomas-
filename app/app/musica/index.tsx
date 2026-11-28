/**
 * La Música de Piko: canciones de Nicaragua, sobre todo de la Costa Caribe,
 * para aprender vocabulario, escucha y cultura.
 *
 * «Aprendemos un idioma nuevo sin dejar atrás nuestra propia voz.»
 *
 * Cada canción es una tarjeta, agrupadas por dificultad. La dificultad va
 * con el nivel del estudiante: se abren las canciones de su nivel (el que le
 * dan sus lecciones de inglés) y las de abajo; completar una canción también
 * abre las del nivel siguiente. Las canciones salen de `content/canciones/` y sólo
 * están las que tienen permiso de uso.
 */

import { useEffect, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Boton } from '../../src/ui/components/Boton';
import { Globo } from '../../src/ui/components/Globo';
import { Pantalla } from '../../src/ui/components/Pantalla';
import { Encabezado } from '../../src/ui/components/Encabezado';
import { Follaje } from '../../src/ui/components/Follaje';
import { PikoMascota } from '../../src/ui/piko/PikoMascota';
import { ContadorSacuanjoches } from '../../src/ui/arbol/ContadorSacuanjoches';
import { Candado } from '../../src/ui/minijuegos/Iconos';
import { Instrumento, Nota } from '../../src/ui/musica/Instrumento';
import { useTextos } from '../../src/ui/textos/useTextos';
import { useProgreso } from '../../src/features/progreso/store';
import { useNivelMusical } from '../../src/features/musica/useNivelMusical';
import { MODO_ADMIN } from '../../src/features/musica/admin';
import { cancionesAbiertas, NIVELES_CANCION, type Cancion } from '../../src/core/canciones/cancion';
import { CANCIONES } from '../../content/canciones';
import { espacio, radio, texto } from '../../src/ui/tokens';
import { crearEstilos, useColor } from '../../src/ui/tema';

/** El nivel anterior, para decir qué hace falta para abrir una canción. */
const ANTERIOR = { inicial: 'inicial', intermedio: 'inicial', avanzado: 'intermedio' } as const;

export default function Musica() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { t } = useTextos();
  const estado = useProgreso((s) => s.estado);
  const nivel = useNivelMusical();

  useEffect(() => {
    useProgreso.getState().recomputar();
  }, []);

  const abiertas = useMemo(
    // En modo administrador, todas abiertas para probarlas.
    () => (MODO_ADMIN ? new Set(CANCIONES.map((c) => c.id)) : cancionesAbiertas(CANCIONES, estado.cancionesCompletas, nivel)),
    [estado.cancionesCompletas, nivel],
  );
  const completas = new Set(estado.cancionesCompletas);
  const total = CANCIONES.length;
  const hechas = CANCIONES.filter((c) => completas.has(c.id)).length;
  const nombreLengua = (c: Cancion) => t(`lengua.${c.lengua}`);

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.pagina} showsVerticalScrollIndicator={false}>
        <Encabezado
          onVolver={() => router.back()}
          volver={t('comun.volver')}
          antetitulo={total > 0 ? t('musica.completadas', { n: hechas, total }) : undefined}
          titulo={t('musica.titulo')}
          derecha={<ContadorSacuanjoches total={estado.sacuanjoches} onPress={() => router.push('/perfil')} />}
        />
        <View style={styles.contenido}>
        <View style={styles.escenario}>
          <View style={[styles.nota, { left: 18, top: 14 }]}>
            <Nota tam={22} tinte={color.verdeHoja} />
          </View>
          <View style={[styles.nota, { left: 120, top: 6 }]}>
            <Nota tam={16} tinte={color.copete} />
          </View>
          <Follaje capas={[{ color: color.hojaClara, alto: 30 }]} style={styles.follaje} />
          <PikoMascota estado="saludando" tam={130} />
          <View style={styles.instrumentos}>
            <Globo hacia="izquierda" style={styles.globo}>{t('musica.lema')}</Globo>
            <View style={styles.filaInstrumentos}>
              <Instrumento imagen="tambor" tam={52} fondo="transparent" />
              <Instrumento imagen="marimba" tam={52} fondo="transparent" />
            </View>
          </View>
        </View>

        {MODO_ADMIN && (
          <View style={styles.admin}>
            <Text style={styles.adminTexto}>{t('musica.admin_activo')}</Text>
          </View>
        )}

        {total > 0 && <Text style={styles.tuNivel}>{t('musica.tu_nivel', { nivel: t(`minijuegos.nivel_${nivel}`) })}</Text>}

        {total === 0 ? (
          <View style={styles.vacia}>
            <Instrumento imagen="guitarra" tam={72} />
            <Text style={styles.vaciaTitulo}>{t('musica.vacia_titulo')}</Text>
            <Text style={styles.vaciaTexto}>{t('musica.vacia')}</Text>
          </View>
        ) : (
          NIVELES_CANCION.map((n) => {
            const delNivel = CANCIONES.filter((c) => c.nivel === n);
            if (delNivel.length === 0) return null;
            return (
              <View key={n} style={styles.grupo}>
                <View style={styles.grupoCabecera}>
                  <Text style={styles.grupoTitulo}>{t(`minijuegos.nivel_${n}`)}</Text>
                  {n === nivel && (
                    <View style={styles.sello}>
                      <Text style={styles.selloTexto}>{t('musica.para_tu_nivel')}</Text>
                    </View>
                  )}
                </View>
                {delNivel.map((c) => {
            const abierta = abiertas.has(c.id);
            const hecha = completas.has(c.id);
            return (
              <View key={c.id} style={[styles.tarjeta, !abierta ? styles.tarjetaCerrada : null]}>
                <View style={styles.fila}>
                  <Instrumento imagen={c.imagen} tam={72} />
                  <View style={styles.textos}>
                    <Text style={styles.nombre}>{c.titulo}</Text>
                    <Text style={styles.detalle}>{t('musica.lengua_region', { lengua: nombreLengua(c), region: c.region })}</Text>
                    <Text style={styles.detalle}>{c.comunidad}</Text>
                    {hecha && <Text style={styles.hecha}>{t('musica.completada')}</Text>}
                  </View>
                </View>
                {abierta ? (
                  <Boton ancho tono={hecha ? 'verde' : 'bosque'} onPress={() => router.push(`/musica/${c.id}` as Href)}>
                    {hecha ? t('musica.repetir') : t('musica.comenzar')}
                  </Boton>
                ) : (
                  <View style={styles.cerrada}>
                    <Candado />
                    <Text style={styles.detalle}>
                      {t('musica.bloqueada_nivel', { nivel: t(`minijuegos.nivel_${c.nivel}`), anterior: t(`minijuegos.nivel_${ANTERIOR[c.nivel]}`) })}
                    </Text>
                  </View>
                )}
              </View>
            );
                })}
              </View>
            );
          })
        )}
        </View>
      </ScrollView>
    </Pantalla>
  );
}

const useEstilos = crearEstilos((color) => ({
  pagina: { flexGrow: 1, paddingBottom: espacio.xl },
  contenido: { gap: espacio.lg, paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2 },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  globo: { maxWidth: 170 },
  filaInstrumentos: { flexDirection: 'row', gap: espacio.xs },
  escenario: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: espacio.lg,
    backgroundColor: color.nube,
    borderRadius: radio.xl,
    overflow: 'hidden',
    paddingTop: espacio.lg,
    paddingBottom: espacio.xs,
  },
  nota: { position: 'absolute' },
  instrumentos: { gap: espacio.md, marginBottom: espacio.xl, alignItems: 'flex-start' },
  admin: {
    gap: espacio.sm,
    backgroundColor: '#FFF1C9',
    borderRadius: radio.lg,
    padding: espacio.md,
  },
  adminTexto: { ...texto.chico, color: '#5C3D02' },
  cuenta: { ...texto.cuerpoFuerte, color: color.verde, textAlign: 'center' },
  tuNivel: { ...texto.chico, color: color.tintaSuave, textAlign: 'center' },
  grupo: { gap: espacio.md },
  grupoCabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.sm, marginTop: espacio.sm },
  grupoTitulo: { ...texto.subtitulo, color: color.grafito },
  sello: { backgroundColor: color.verdePasto, borderRadius: radio.redondo, paddingHorizontal: 10, paddingVertical: 4 },
  selloTexto: { ...texto.etiqueta, fontSize: 11, color: color.verdeHondo },
  vacia: {
    alignItems: 'center',
    gap: espacio.sm,
    backgroundColor: color.blanco,
    borderRadius: radio.xl,
    padding: espacio.xl,
  },
  vaciaTitulo: { ...texto.subtitulo, color: color.grafito, textAlign: 'center' },
  vaciaTexto: { ...texto.cuerpo, color: color.tinta, textAlign: 'center' },
  tarjeta: {
    gap: espacio.lg,
    backgroundColor: color.blanco,
    borderRadius: radio.xl,
    padding: espacio.lg + 2,
  },
  tarjetaCerrada: { backgroundColor: color.papelHondo },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.lg },
  textos: { flex: 1, gap: 2 },
  nombre: { ...texto.subtitulo, color: color.grafito },
  detalle: { ...texto.chico, color: color.tinta, flexShrink: 1 },
  hecha: { ...texto.etiqueta, fontSize: 11, color: color.aciertoTinta },
  cerrada: { flexDirection: 'row', alignItems: 'center', gap: espacio.sm },
}));
