/**
 * En qué lengua está la app.
 *
 * Una pastilla con la ficha de la lengua elegida; al tocarla sube una hoja con
 * todas las lenguas de la Costa. Las que ya tienen la interfaz traducida se
 * eligen; las demás aparecen con su color y «En proceso»: existen, están
 * reservadas y no fingen contenido.
 */

import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ficha, Pastilla } from './Piezas';
import { aspectoLengua } from '../lenguas';
import { IDIOMAS_APP, type IdiomaApp } from '../textos/traducir';
import { useTextos } from '../textos/useTextos';
import { useIdioma } from '../../features/idioma/store';
import type { LangCode } from '../../core/content/schema';
import { espacio, fuente, radio, texto } from '../tokens';
import { crearEstilos, useColor } from '../tema';

/** Todas las que se muestran, en este orden. */
const TODAS: readonly LangCode[] = ['spa', 'miq', 'eng', 'sum', 'rma', 'cab'];

const lista = (l: LangCode): l is IdiomaApp => (IDIOMAS_APP as readonly string[]).includes(l);

export interface SelectorIdiomaProps {
  /** Sobre una banda verde la pastilla va en verde hondo. */
  sobreVerde?: boolean;
}

export function SelectorIdioma({ sobreVerde = false }: SelectorIdiomaProps) {
  const styles = useEstilos();
  const color = useColor();
  const insets = useSafeAreaInsets();
  const { t, idioma } = useTextos();
  const cambiar = useIdioma((s) => s.cambiar);
  const [abierto, setAbierto] = useState(false);
  const actual = aspectoLengua(idioma, color);

  return (
    <>
      <Pressable
        onPress={() => setAbierto(true)}
        accessibilityRole="button"
        accessibilityLabel={`${t('portada.lengua_app')} ${actual.autonimo}. Cambiar`}
        hitSlop={6}
        style={({ pressed }) => [
          styles.pastilla,
          { backgroundColor: sobreVerde ? color.verdeHondo : color.blanco },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Ficha fondo={actual.acento} tinta={actual.sobreAcento} tam={26}>
          {actual.abrev}
        </Ficha>
        <View>
          <Text style={[styles.pastillaEtiqueta, { color: sobreVerde ? color.menta : color.tintaSuave }]}>
            {t('portada.lengua_app')}
          </Text>
          <Text style={[styles.pastillaNombre, { color: sobreVerde ? color.papel : color.grafito }]}>{actual.autonimo}</Text>
        </View>
        <Text style={[styles.flecha, { color: sobreVerde ? color.menta : color.tintaSuave }]}>⌄</Text>
      </Pressable>

      <Modal visible={abierto} transparent animationType="fade" onRequestClose={() => setAbierto(false)}>
        <Pressable style={styles.velo} onPress={() => setAbierto(false)} accessibilityLabel="Cerrar">
          <Pressable style={[styles.hoja, { paddingBottom: insets.bottom + espacio.lg }]} onPress={() => undefined}>
            <View style={styles.asa} />
            <Text style={styles.hojaAntetitulo}>{t('portada.lengua_app')}</Text>
            <Text style={styles.hojaTitulo}>¿En qué lengua te hablo?</Text>
            <ScrollView contentContainerStyle={styles.lista} showsVerticalScrollIndicator={false}>
              {TODAS.map((l) => {
                const a = aspectoLengua(l, color);
                const puede = lista(l);
                const elegida = l === idioma;
                return (
                  <Pressable
                    key={l}
                    disabled={!puede}
                    onPress={() => {
                      if (!puede) return;
                      cambiar(l);
                      setAbierto(false);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: elegida, disabled: !puede }}
                    accessibilityLabel={`${a.autonimo}${puede ? '' : ', en proceso'}`}
                    style={({ pressed }) => [
                      styles.fila,
                      { backgroundColor: elegida ? color.aciertoFondo : puede ? color.blanco : color.papelHondo },
                      pressed && puede && { transform: [{ scale: 0.98 }] },
                    ]}
                  >
                    <Ficha fondo={puede ? a.acento : a.suave} tinta={puede ? a.sobreAcento : a.acento} tam={44}>
                      {a.abrev}
                    </Ficha>
                    <View style={styles.filaTextos}>
                      <Text style={[styles.filaNombre, !puede && { color: color.tintaSuave }]}>{a.autonimo}</Text>
                      <Text style={styles.filaDonde} numberOfLines={1}>
                        {a.donde}
                      </Text>
                    </View>
                    {elegida ? (
                      <Pastilla fondo={color.verdePasto} tinta={color.verdeHondo}>
                        En uso
                      </Pastilla>
                    ) : puede ? (
                      <Pastilla fondo={color.aciertoFondo} tinta={color.verde}>
                        Lista
                      </Pastilla>
                    ) : (
                      <Pastilla fondo={color.borde} tinta={color.tintaSuave}>
                        En proceso
                      </Pastilla>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text style={styles.nota}>
              Ninguna lengua se publica sin validación de hablantes nativos. Las que están en proceso ya tienen su color
              reservado.
            </Text>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const useEstilos = crearEstilos((color) => ({
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.sm,
    borderRadius: radio.md,
    paddingVertical: 6,
    paddingLeft: 7,
    paddingRight: espacio.md,
  },
  pastillaEtiqueta: { fontFamily: fuente.cuerpo, fontSize: 10.5, lineHeight: 13 },
  pastillaNombre: { fontFamily: fuente.titulo, fontSize: 15, lineHeight: 18 },
  flecha: { fontFamily: fuente.titulo, fontSize: 16, marginTop: -6 },
  velo: { flex: 1, backgroundColor: 'rgba(10,69,48,0.55)', justifyContent: 'flex-end' },
  hoja: {
    backgroundColor: color.papel,
    borderTopLeftRadius: radio.xxl,
    borderTopRightRadius: radio.xxl,
    paddingTop: espacio.md,
    paddingHorizontal: espacio.lg + 2,
    maxHeight: '88%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  asa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: color.borde, marginBottom: espacio.lg },
  hojaAntetitulo: { ...texto.etiqueta, color: color.tintaSuave },
  hojaTitulo: { ...texto.titulo, color: color.grafito, marginTop: 4, marginBottom: espacio.lg },
  lista: { gap: 10, paddingBottom: espacio.md },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    borderRadius: radio.xl - 2,
    padding: espacio.md + 2,
  },
  filaTextos: { flex: 1, minWidth: 0 },
  filaNombre: { fontFamily: fuente.titulo, fontSize: 20, lineHeight: 24, color: color.grafito },
  filaDonde: { fontFamily: fuente.cuerpo, fontSize: 13, lineHeight: 17, color: color.tintaSuave, marginTop: 2 },
  nota: { ...texto.chico, color: color.tintaSuave, marginTop: espacio.sm },
}));
