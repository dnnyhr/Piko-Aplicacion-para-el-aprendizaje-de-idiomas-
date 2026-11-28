/**
 * Portada. Piko saluda y se elige el camino.
 *
 * Dos destinos del tamaño de una mano —practicar sola y estar en clase— que se
 * distinguen por su color antes de leerse. "Practicar sola" va primero a
 * propósito: es lo único que funciona sin que haya nadie más cerca, y es lo
 * que un niño puede abrir en su casa. Lo demás va en tarjetas más chicas, y el
 * acceso del maestro es una banda al pie: presente, sin competir.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Globo } from '../src/ui/components/Globo';
import { Pantalla } from '../src/ui/components/Pantalla';
import { Encabezado } from '../src/ui/components/Encabezado';
import { Follaje } from '../src/ui/components/Follaje';
import { Flor } from '../src/ui/components/Flor';
import { Ficha, Pastilla, Tarjeta, Tramos } from '../src/ui/components/Piezas';
import { SelectorIdioma } from '../src/ui/components/SelectorIdioma';
import { PikoMascota } from '../src/ui/piko/PikoMascota';
import { ISOLOGO_SVG } from '../src/ui/piko/vector.gen';
import { elegir } from '../src/ui/piko/frases';
import { useTextos } from '../src/ui/textos/useTextos';
import { MiniaturaArbol } from '../src/ui/arbol/MiniaturaArbol';
import { IconoTrompo } from '../src/ui/minijuegos/Trompo';
import { Nota } from '../src/ui/musica/Instrumento';
import { useProgreso } from '../src/features/progreso/store';
import { etapaDe, nivelDe, progresoNivel } from '../src/core/progress/arbol';
import { resumenLogros } from '../src/core/logros/evaluar';
import { espacio, fuente, radio, texto } from '../src/ui/tokens';
import { crearEstilos, useColor } from '../src/ui/tema';

export default function Portada() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { t, frases } = useTextos();
  const bienvenida = useMemo(() => elegir(frases('piko.bienvenida')), [frases]);
  const estado = useProgreso((s) => s.estado);
  const sacuanjoches = estado.sacuanjoches;
  const logros = useMemo(() => resumenLogros(estado), [estado]);
  const nivel = progresoNivel(sacuanjoches);
  // Tocar a Piko: dice otra cosa, salta, y la primera vez cuenta para «Conoce a Piko».
  const [tocado, setTocado] = useState<string | null>(null);
  const [festeja, setFesteja] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tocarPiko = () => {
    setTocado(elegir(frases('piko.tocado')));
    setFesteja(true);
    if (reloj.current) clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setFesteja(false), 1200);
    useProgreso.getState().registrarHito('piko');
  };
  useEffect(() => () => {
    if (reloj.current) clearTimeout(reloj.current);
  }, []);

  // Lo guardado de otras veces, para que el madroño aparezca como quedó.
  useEffect(() => {
    useProgreso.getState().recomputar();
  }, []);

  const ir = (ruta: Href) => () => router.push(ruta);
  const logo = useMemo(() => ISOLOGO_SVG.replace(/#0F5D3D/g, color.papel), [color.papel]);

  return (
    <Pantalla acolchado={false} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Encabezado>
          <View style={styles.cabecera}>
            <SvgXml xml={logo} width={112} height={60} accessibilityLabel="Piko" />
            <View style={styles.flex} />
            <Pressable
              onPress={ir('/perfil')}
              accessibilityRole="button"
              accessibilityLabel={`Tenés ${sacuanjoches} sacuanjoches. Ver mi perfil`}
              style={({ pressed }) => [styles.contador, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.contadorFila}>
                <Flor tam={18} petalo={color.papel} />
                <Text style={styles.contadorNumero}>{sacuanjoches}</Text>
              </View>
              <Text style={styles.contadorEtiqueta}>sacuanjoches</Text>
            </Pressable>
          </View>
          <View style={styles.subcabecera}>
            <Text style={styles.lema}>{t('portada.lema')}</Text>
            <SelectorIdioma sobreVerde />
          </View>
        </Encabezado>

        <View style={styles.cuerpo}>
          <Tarjeta onPress={ir('/practicar')} accessibilityLabel={t('portada.practicar')}>
            <View style={styles.tarjetaTitulo}>
              <Ficha fondo={color.aciertoFondo} tam={46}>
                <Flor tam={26} petalo={color.verdePasto} />
              </Ficha>
              <Text style={styles.grande}>{t('portada.practicar')}</Text>
            </View>
            <Text style={styles.desc}>{t('portada.practicar_desc')}</Text>
            <View style={styles.avance}>
              <Tramos hechos={Math.round(nivel.fraccion * 5)} ancho={16} />
              <Text style={styles.chico}>
                Nivel {nivel.nivel} · {etapaDe(sacuanjoches).nombre}
              </Text>
            </View>
          </Tarjeta>

          <Tarjeta onPress={ir('/estudiante/unirse')} accessibilityLabel={t('portada.unirme')}>
            <View style={styles.tarjetaTitulo}>
              <Ficha fondo={color.nube} tam={46}>
                <View style={[styles.anillo, { borderColor: color.cieloHondo }]} />
              </Ficha>
              <Text style={styles.grande}>{t('portada.unirme')}</Text>
            </View>
            <Text style={styles.desc}>{t('portada.unirme_desc')}</Text>
            <Pastilla fondo={color.nube} tinta={color.grafito} punto={color.cieloHondo} style={styles.pastilla}>
              {t('portada.red_aula')}
            </Pastilla>
          </Tarjeta>

          <Tarjeta onPress={ir('/pronunciar')} style={styles.fila} accessibilityLabel={t('portada.pronunciar')}>
            <Ficha fondo={color.copeteSuave} tam={46}>
              <View style={[styles.microfono, { backgroundColor: color.copete }]} />
            </Ficha>
            <View style={styles.flex}>
              <Text style={styles.medio}>{t('portada.pronunciar')}</Text>
              <Text style={styles.chico}>{t('portada.pronunciar_desc')}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Tarjeta>

          <View style={styles.rejilla}>
            <Tarjeta onPress={ir('/minijuegos')} contenedor={styles.celdaFuera} style={styles.celda} accessibilityLabel={t('portada.minijuegos')}>
              <Ficha fondo={color.intentoFondo} tam={52}>
                <IconoTrompo tam={40} />
              </Ficha>
              <Text style={styles.medio}>{t('portada.minijuegos')}</Text>
              <Text style={styles.chico}>{t('portada.minijuegos_desc')}</Text>
            </Tarjeta>
            <Tarjeta onPress={ir('/musica')} contenedor={styles.celdaFuera} style={styles.celda} accessibilityLabel={t('portada.musica')}>
              <Ficha fondo={color.coralSuave} tam={52}>
                <Nota tam={26} tinte={color.coral} />
              </Ficha>
              <Text style={styles.medio}>{t('portada.musica')}</Text>
              <Text style={styles.chico}>{t('portada.musica_desc')}</Text>
            </Tarjeta>
            <Tarjeta onPress={ir('/perfil')} contenedor={styles.celdaFuera} style={styles.celda} accessibilityLabel="Ver mi madroño y mi perfil">
              <Ficha fondo={color.nube} tam={52}>
                <MiniaturaArbol etapa={etapaDe(sacuanjoches).id} tam={44} />
              </Ficha>
              <Text style={styles.medio}>Mi madroño</Text>
              <Text style={styles.chico}>
                Nivel {nivelDe(sacuanjoches)} · {etapaDe(sacuanjoches).nombre}
              </Text>
            </Tarjeta>
            <Tarjeta onPress={ir('/logros')} contenedor={styles.celdaFuera} style={styles.celda} accessibilityLabel={t('portada.logros')}>
              <Ficha fondo={color.copeteSuave} tam={52}>
                <Text style={styles.trofeo}>🏆</Text>
              </Ficha>
              <Text style={styles.medio}>{t('portada.logros')}</Text>
              <Text style={styles.chico}>
                {t('logros.desbloqueados', { n: logros.desbloqueados, total: logros.total })}
                {logros.especiales.length > 0 ? ' · ⭐' : ''}
              </Text>
            </Tarjeta>
          </View>

          <Tarjeta onPress={ir('/mi-forma-de-aprender')} style={styles.fila} accessibilityLabel={t('portada.mi_forma')}>
            <Ficha fondo={color.papelHondo} tam={40}>
              <Text style={styles.letraA}>Aa</Text>
            </Ficha>
            <View style={styles.flex}>
              <Text style={styles.medio}>{t('portada.mi_forma')}</Text>
              <Text style={styles.chico}>{t('portada.mi_forma_desc')}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Tarjeta>
        </View>

        <View style={styles.escena}>
          <Follaje capas={[{ color: color.hojaClara, alto: 36 }]} style={styles.follaje} />
          <Pressable
            onPress={tocarPiko}
            accessibilityRole="button"
            accessibilityLabel="Saludar a Piko"
            hitSlop={8}
            style={styles.piko}
          >
            <PikoMascota key={festeja ? 'salta' : 'quieto'} estado={festeja ? 'celebrando' : 'saludando'} tam={176} />
          </Pressable>
          <Globo style={styles.globo}>{tocado ?? bienvenida}</Globo>
        </View>

        <Pressable onPress={ir('/maestro')} accessibilityRole="button" style={({ pressed }) => [styles.maestro, pressed && { opacity: 0.8 }]}>
          <View style={styles.maestroCuadro} />
          <Text style={styles.maestroTexto}>{t('portada.maestro')}</Text>
          <Text style={[styles.chevron, styles.maestroChevron]}>›</Text>
        </Pressable>
      </ScrollView>
    </Pantalla>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { flexGrow: 1 },
  flex: { flex: 1 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  contador: {
    backgroundColor: color.verdeHondo,
    borderRadius: radio.md,
    paddingVertical: 9,
    paddingHorizontal: 13,
    alignItems: 'center',
  },
  contadorFila: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  contadorNumero: { fontFamily: fuente.titulo, fontSize: 22, lineHeight: 24, color: color.verdePasto },
  contadorEtiqueta: { fontFamily: fuente.cuerpo, fontSize: 10.5, lineHeight: 13, color: color.nube, marginTop: 2 },
  subcabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, marginTop: espacio.md },
  lema: { flex: 1, fontFamily: fuente.titulo, fontSize: 17, lineHeight: 21, color: color.papel },

  cuerpo: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.md + 2 },
  tarjetaTitulo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  grande: { ...texto.titulo, fontSize: 25, lineHeight: 29, color: color.grafito, flexShrink: 1 },
  desc: { ...texto.cuerpo, fontSize: 15, lineHeight: 21, color: color.tintaSuave, marginTop: espacio.md },
  avance: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: espacio.md + 2 },
  anillo: { width: 20, height: 20, borderRadius: 10, borderWidth: 3 },
  microfono: { width: 14, height: 22, borderRadius: 7 },
  pastilla: { marginTop: espacio.md + 2 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.md },
  celdaFuera: { flexGrow: 1, flexBasis: '46%', minWidth: 140 },
  celda: { flex: 1, gap: 6, padding: espacio.lg, borderRadius: radio.lg + 2 },
  medio: { fontFamily: fuente.titulo, fontSize: 18, lineHeight: 22, color: color.grafito, marginTop: 4 },
  chico: { ...texto.chico, color: color.tintaSuave },
  trofeo: { fontSize: 26 },
  letraA: { fontFamily: fuente.titulo, fontSize: 17, color: color.verde },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, padding: espacio.md + 2, borderRadius: radio.lg + 2 },
  chevron: { fontFamily: fuente.titulo, fontSize: 26, color: color.tintaSuave },

  escena: { height: 210, marginTop: espacio.md, justifyContent: 'flex-end' },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  piko: { position: 'absolute', left: espacio.lg, bottom: 6 },
  globo: { position: 'absolute', right: espacio.lg, bottom: 86, maxWidth: 190 },
  maestro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: color.papelHondo,
    paddingVertical: espacio.lg,
    paddingHorizontal: espacio.lg + 2,
  },
  maestroCuadro: { width: 18, height: 18, borderRadius: 6, borderWidth: 2, borderColor: color.tintaSuave },
  maestroTexto: { flex: 1, fontFamily: fuente.cuerpoMedio, fontSize: 14, color: color.tintaSuave },
  maestroChevron: { fontSize: 20 },
}));
