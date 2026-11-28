/**
 * Mi forma de aprender.
 *
 * Cada quien acomoda Piko como le sirve. Son gustos, no etiquetas: la pantalla
 * nunca pregunta por qué ni clasifica a nadie, y se puede combinar todo.
 * Cada cambio se ve al instante y queda guardado en el teléfono.
 */

import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Boton } from '../src/ui/components/Boton';
import { Globo } from '../src/ui/components/Globo';
import { Marca } from '../src/ui/components/Marca';
import { Encabezado } from '../src/ui/components/Encabezado';
import { Pantalla } from '../src/ui/components/Pantalla';
import { PikoMascota } from '../src/ui/piko/PikoMascota';
import { Parlante } from '../src/ui/minijuegos/Iconos';
import { crearEstilos, useColor } from '../src/ui/tema';
import { espacio, radio, texto } from '../src/ui/tokens';
import { useTextos } from '../src/ui/textos/useTextos';
import { usePreferencias } from '../src/features/preferencias/store';
import { useNarrador } from '../src/features/instrucciones/useNarrador';
import { TAMANOS, tamanoVecino } from '../src/core/preferencias/preferencias';
import { RECURSOS_SENAS } from '../content/senas';

export default function MiFormaDeAprender() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { t } = useTextos();
  const { voz, decir } = useNarrador();
  const { tamano, contraste, narracion, pasoAPaso, senas, cambiar, restablecer } = usePreferencias();
  const nivel = TAMANOS.indexOf(tamano);

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.pagina} showsVerticalScrollIndicator={false}>
        <Encabezado onVolver={() => router.back()} volver={t('comun.volver')} antetitulo="Para que Piko te hable como te sirve" titulo={t('forma.titulo')} />
        <View style={styles.contenido}>
        <View style={styles.saludo}>
          <PikoMascota estado="saludando" tam={96} />
          <Globo style={styles.globo}>{t('forma.saludo')}</Globo>
        </View>

        <View style={styles.tarjeta}>
          <View style={styles.fila}>
            <View style={styles.icono}>
              <Text style={styles.iconoLetras}>Aa</Text>
            </View>
            <View style={styles.textos}>
              <Text style={styles.nombre}>{t('forma.letras')}</Text>
              <Text style={styles.ayuda} accessibilityLiveRegion="polite">
                {t(`forma.tam_${tamano}`)}
              </Text>
            </View>
          </View>
          <View style={styles.tamanos}>
            <Pressable
              onPress={() => cambiar({ tamano: tamanoVecino(tamano, -1) })}
              disabled={nivel === 0}
              accessibilityRole="button"
              accessibilityLabel={t('forma.mas_chicas')}
              accessibilityState={{ disabled: nivel === 0 }}
              style={[styles.tamanoBoton, nivel === 0 ? styles.apagado : null]}
            >
              <Text style={styles.tamanoMenos}>A−</Text>
            </Pressable>
            <View style={styles.puntos} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {TAMANOS.map((x, i) => (
                <View key={x} style={[styles.punto, i <= nivel ? styles.puntoLleno : null]} />
              ))}
            </View>
            <Pressable
              onPress={() => cambiar({ tamano: tamanoVecino(tamano, 1) })}
              disabled={nivel === TAMANOS.length - 1}
              accessibilityRole="button"
              accessibilityLabel={t('forma.mas_grandes')}
              accessibilityState={{ disabled: nivel === TAMANOS.length - 1 }}
              style={[styles.tamanoBoton, nivel === TAMANOS.length - 1 ? styles.apagado : null]}
            >
              <Text style={styles.tamanoMas}>A+</Text>
            </Pressable>
          </View>
        </View>

        <Interruptor
          icono={
            <Svg width={30} height={30} viewBox="0 0 24 24">
              <Circle cx={12} cy={12} r={10} fill={color.blanco} stroke={color.grafito} strokeWidth={2} />
              <Path d="M12 2 A10 10 0 0 1 12 22 Z" fill={color.grafito} />
            </Svg>
          }
          nombre={t('forma.contraste')}
          ayuda={t('forma.contraste_ayuda')}
          activo={contraste}
          onCambiar={(v) => cambiar({ contraste: v })}
        />

        <Interruptor
          icono={<Parlante tam={26} />}
          oscuro
          nombre={t('forma.narracion')}
          ayuda={t('forma.narracion_ayuda')}
          activo={narracion}
          onCambiar={(v) => cambiar({ narracion: v })}
        >
          {narracion && (
            <Boton chico tono="cielo" onPress={() => decir([voz(t('forma.voz_prueba'))])}>
              {t('forma.probar_voz')}
            </Boton>
          )}
        </Interruptor>

        <Interruptor
          icono={<Text style={styles.iconoLetras}>1·2</Text>}
          nombre={t('forma.pasos')}
          ayuda={t('forma.pasos_ayuda')}
          activo={pasoAPaso}
          onCambiar={(v) => cambiar({ pasoAPaso: v })}
        />

        <Interruptor
          icono={
            <Svg width={30} height={30} viewBox="0 0 24 24">
              <Rect x={2} y={4} width={20} height={16} rx={3} fill={color.blanco} stroke={color.grafito} strokeWidth={2} />
              <Path d="M10 8.5 L16 12 L10 15.5 Z" fill={color.grafito} />
            </Svg>
          }
          nombre={t('forma.senas')}
          ayuda={t('forma.senas_ayuda')}
          activo={senas}
          onCambiar={(v) => cambiar({ senas: v })}
        >
          {senas && RECURSOS_SENAS.length === 0 && <Text style={styles.ayuda}>{t('senas.pendiente')}</Text>}
        </Interruptor>

        <Text style={styles.nota}>{t('forma.guardado')}</Text>

        <View style={styles.acciones}>
          <Boton ancho tono="bosque" onPress={() => router.back()}>
            {t('forma.listo')}
          </Boton>
          <Boton ancho tono="fantasma" onPress={restablecer}>
            {t('forma.restablecer')}
          </Boton>
        </View>
        </View>
      </ScrollView>
    </Pantalla>
  );
}

interface InterruptorProps {
  icono: ReactNode;
  /** El icono es claro y necesita un fondo oscuro. */
  oscuro?: boolean;
  nombre: string;
  ayuda: string;
  activo: boolean;
  onCambiar: (activo: boolean) => void;
  children?: ReactNode;
}

/** Toda la tarjeta se puede tocar: es un blanco grande, y el estado se lee además de verse. */
function Interruptor({ icono, oscuro, nombre, ayuda, activo, onCambiar, children }: InterruptorProps) {
  const styles = useEstilos();
  const color = useColor();
  const { t } = useTextos();
  return (
    <View style={[styles.tarjeta, activo ? styles.tarjetaActiva : null]}>
      <Pressable
        onPress={() => onCambiar(!activo)}
        accessibilityRole="switch"
        accessibilityLabel={nombre}
        accessibilityHint={ayuda}
        accessibilityState={{ checked: activo }}
        aria-checked={activo}
        style={styles.fila}
      >
        <View style={[styles.icono, oscuro ? styles.iconoOscuro : null]}>{icono}</View>
        <View style={styles.textos}>
          <Text style={styles.nombre}>{nombre}</Text>
          <Text style={styles.ayuda}>{ayuda}</Text>
        </View>
        <View style={styles.estado}>
          <View style={[styles.pista, { backgroundColor: activo ? color.verdePasto : color.borde }, activo ? styles.pistaActiva : null]}>
            <View style={styles.perilla}>{activo && <Marca tipo="visto" tinta={color.verde} tam={16} />}</View>
          </View>
          <Text style={styles.estadoTexto}>{t(activo ? 'forma.si' : 'forma.no')}</Text>
        </View>
      </Pressable>
      {children}
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  pagina: { paddingBottom: espacio.xl },
  contenido: { gap: espacio.md + 2, paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2 },
  saludo: { flexDirection: 'row', alignItems: 'center' },
  globo: { flex: 1, marginLeft: espacio.sm },

  tarjeta: {
    gap: espacio.md,
    backgroundColor: color.blanco,
    borderRadius: radio.xl - 2,
    padding: espacio.lg,
  },
  tarjetaActiva: { backgroundColor: color.aciertoFondo },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, minHeight: 56 },
  icono: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: color.nube,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoOscuro: { backgroundColor: color.cieloHondo },
  iconoLetras: { fontFamily: 'Fredoka_600SemiBold', fontSize: 20, color: color.verde },
  textos: { flex: 1, gap: 2 },
  nombre: { ...texto.subtitulo, color: color.grafito },
  ayuda: { ...texto.chico, color: color.tinta },

  estado: { alignItems: 'center', gap: 2, minWidth: 44 },
  pista: { width: 58, height: 34, borderRadius: 17, padding: 4, flexDirection: 'row', justifyContent: 'flex-start' },
  pistaActiva: { justifyContent: 'flex-end' },
  perilla: { width: 26, height: 26, borderRadius: 13, backgroundColor: color.blanco, alignItems: 'center', justifyContent: 'center' },
  estadoTexto: { ...texto.chico, fontFamily: 'Fredoka_600SemiBold', color: color.tinta },

  tamanos: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.md },
  tamanoBoton: {
    width: 72,
    height: 56,
    borderRadius: radio.lg - 2,
    backgroundColor: color.nube,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apagado: { opacity: 0.4 },
  tamanoMenos: { fontFamily: 'Fredoka_600SemiBold', fontSize: 18, color: color.tintaCielo },
  tamanoMas: { fontFamily: 'Fredoka_600SemiBold', fontSize: 26, color: color.tintaCielo },
  puntos: { flexDirection: 'row', gap: espacio.sm, alignItems: 'center' },
  punto: { width: 14, height: 14, borderRadius: 7, backgroundColor: color.papelHondo },
  puntoLleno: { backgroundColor: color.verdePasto },

  nota: { ...texto.chico, color: color.tintaSuave, textAlign: 'center' },
  acciones: { gap: espacio.sm },
}));
