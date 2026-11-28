/**
 * La sala de juego del estudiante.
 *
 * Tres momentos: esperando que el maestro arranque, jugando, y el resumen de
 * la ronda. Si el wifi se cae a mitad de camino, la pantalla lo dice pero
 * **no** interrumpe el juego: las respuestas se siguen guardando y viajan
 * solas cuando vuelve la señal.
 */

import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Boton } from '../../src/ui/components/Boton';
import { Globo } from '../../src/ui/components/Globo';
import { Follaje } from '../../src/ui/components/Follaje';
import { Etiqueta, Pastilla } from '../../src/ui/components/Piezas';
import { FinRonda } from '../../src/features/exercises/FinRonda';
import { Pantalla } from '../../src/ui/components/Pantalla';
import { PikoMascota } from '../../src/ui/piko/PikoMascota';
import { elegir } from '../../src/ui/piko/frases';
import { useTextos } from '../../src/ui/textos/useTextos';
import { Runner, type ResultadoRonda } from '../../src/features/exercises/Runner';
import { useAulaCliente } from '../../src/features/aula/cliente';
import { useProgreso } from '../../src/features/progreso/store';
import { ContadorSacuanjoches } from '../../src/ui/arbol/ContadorSacuanjoches';
import { recompensaEntre, type Recompensa } from '../../src/core/progress/arbol';
import { espacio, fuente, radio, texto } from '../../src/ui/tokens';
import { crearEstilos, useColor } from '../../src/ui/tema';

export default function Jugar() {
  const styles = useEstilos();
  const color = useColor();
  const router = useRouter();
  const { items, roster, studentId, conexion, board, reintentaEnMs } = useAulaCliente();
  const responder = useAulaCliente((s) => s.responder);
  const limpiarRonda = useAulaCliente((s) => s.limpiarRonda);
  const terminarLeccion = useAulaCliente((s) => s.terminarLeccion);
  const salir = useAulaCliente((s) => s.salir);
  const estado = useProgreso((s) => s.estado);
  const { t, frases } = useTextos();

  const [resultado, setResultado] = useState<ResultadoRonda | null>(null);
  const [recompensa, setRecompensa] = useState<Recompensa | null>(null);

  const yo = roster.find((r) => r.id === studentId);

  // Cada ronda nueva borra el resumen de la anterior.
  useEffect(() => {
    if (items) setResultado(null);
  }, [items]);

  // Si se perdió la identidad (p. ej. el maestro cerró la sala), se vuelve.
  useEffect(() => {
    if (!studentId) router.replace('/estudiante/unirse');
  }, [studentId, router]);

  const desconectado = conexion === 'caido';

  if (items && !resultado) {
    return (
      <View style={styles.raiz}>
        {desconectado && (
          <View style={styles.cintaCaida}>
            <Text style={styles.cintaTexto}>
              {t('jugar.sin_senal')}
              {reintentaEnMs ? t('jugar.reintento', { segundos: Math.round(reintentaEnMs / 1000) }) : ''}
            </Text>
          </View>
        )}
        <Runner
          items={items}
          onResponder={(item, acerto, ms) => responder(item, item.skill, acerto, ms)}
          onTerminar={(r) => {
            const antes = useProgreso.getState().estado.sacuanjoches;
            terminarLeccion(items, r.aciertos);
            setRecompensa(recompensaEntre(antes, useProgreso.getState().estado.sacuanjoches));
            setResultado(r);
          }}
        />
      </View>
    );
  }

  if (resultado) {
    const bien = resultado.aciertos / Math.max(1, resultado.respondidas) >= 0.7;
    const miFila = board.find((b) => b.studentId === studentId);
    const frase = recompensa?.crecioArbol
      ? elegir(frases('piko.arbol_crece'))
      : recompensa?.subioNivel
        ? elegir(frases('piko.subir_nivel'))
        : bien
          ? elegir(frases('piko.fin_bien'))
          : elegir(frases('piko.fin_normal'));

    return (
      <FinRonda
        sello="Ronda terminada · en clase"
        aciertos={resultado.aciertos}
        total={resultado.respondidas}
        frase={frase}
        recompensa={recompensa}
        extra={
          <>
            <View style={styles.marcador}>
              <Dato valor={String(estado.xp)} etiqueta={t('comun.xp_total')} />
              <Dato valor={String(miFila?.correct ?? estado.correct)} etiqueta={t('jugar.en_la_clase')} />
            </View>
            {board.length > 1 && (
              <View style={styles.tabla}>
                <Etiqueta tinta={color.verdePasto}>{t('comun.como_va_la_clase')}</Etiqueta>
                {board.slice(0, 8).map((fila, i) => (
                  <View key={fila.studentId} style={[styles.filaTabla, fila.studentId === studentId && styles.filaMia]}>
                    <Text style={[styles.puesto, fila.studentId === studentId && styles.tintaMia]}>{i + 1}</Text>
                    <Text style={[styles.nombreTabla, fila.studentId === studentId && styles.tintaMia]}>{fila.nombre}</Text>
                    <Text style={[styles.cuentaTabla, fila.studentId === studentId && styles.tintaMia]}>{fila.correct}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        }
      >
        <Boton
          ancho
          tono="verde"
          onPress={() => {
            limpiarRonda();
            setResultado(null);
          }}
        >
          {t('jugar.esperar_ronda')}
        </Boton>
      </FinRonda>
    );
  }

  // La espera la llena Piko, no un reloj.
  return (
    <Pantalla acolchado={false} fondo={color.verdePasto} arriba={color.verdeHondo}>
      <View style={styles.espera}>
        <View style={styles.esperaArriba}>
          <Pastilla fondo={color.verde} tinta={color.verdePasto} grande>
            {desconectado ? t('jugar.sin_senal') : 'Ya estás dentro'}
          </Pastilla>
          <Text style={styles.esperaTitulo}>{yo ? yo.nombre : 'Ya estás dentro'}</Text>
          <Text style={styles.esperaTexto}>
            {desconectado ? t('jugar.se_corto') : 'El maestro arranca la ronda en un momento. No cierres la app.'}
          </Text>

          {yo && (
            <View style={styles.credencial}>
              <View style={styles.credencialFila}>
                <View style={[styles.latido, { backgroundColor: desconectado ? color.pico : color.verdePasto }]} />
                <Text style={styles.credencialEtiqueta}>{desconectado ? t('jugar.sin_senal') : 'Conectado'}</Text>
                <View style={styles.flex} />
                <ContadorSacuanjoches total={estado.sacuanjoches} onPress={() => router.push('/perfil')} />
              </View>
              <Text style={styles.credencialXp}>
                {t('comun.xp_correctas', { xp: estado.xp, correctas: estado.correct, respondidas: estado.answered })}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.escena}>
          <Follaje
            capas={[
              { color: color.verde, alto: 48, base: 120 },
              { color: color.verdeBosque, alto: 44, base: 70 },
              { color: color.verdePasto, alto: 76 },
            ]}
            style={styles.follaje}
          />
          <PikoMascota estado={desconectado ? 'dormido' : 'idle'} tam={200} style={styles.piko} />
          <Globo hacia="derecha" style={styles.globo}>
            {desconectado ? t('jugar.se_corto') : elegir(frases('piko.esperando'))}
          </Globo>
        </View>

        <View style={styles.pie}>
          <Boton
            ancho
            tono="hondo"
            onPress={() => {
              salir();
              router.replace('/');
            }}
          >
            {t('jugar.salir')}
          </Boton>
        </View>
      </View>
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
  raiz: { flex: 1, backgroundColor: color.verdeHondo },
  cintaCaida: { backgroundColor: color.intentoFondo, paddingVertical: espacio.sm },
  cintaTexto: { ...texto.chico, color: color.intentoTinta, textAlign: 'center' },
  flex: { flex: 1 },

  espera: { flex: 1, backgroundColor: color.verdeHondo },
  esperaArriba: { paddingHorizontal: espacio.xl - 4, paddingTop: espacio.xl },
  esperaTitulo: { ...texto.display, fontSize: 31, lineHeight: 35, color: color.papel, marginTop: 14 },
  esperaTexto: { ...texto.cuerpo, color: color.nube, marginTop: espacio.sm },
  credencial: { marginTop: espacio.xl - 2, backgroundColor: color.verde, borderRadius: radio.xl - 2, padding: espacio.lg, gap: espacio.sm },
  credencialFila: { flexDirection: 'row', alignItems: 'center', gap: espacio.sm },
  latido: { width: 9, height: 9, borderRadius: 5 },
  credencialEtiqueta: { ...texto.etiqueta, color: color.verdePasto },
  credencialXp: { ...texto.chico, color: color.menta },
  escena: { flex: 1, minHeight: 300, justifyContent: 'flex-end' },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  piko: { position: 'absolute', right: 10, bottom: 26 },
  globo: { position: 'absolute', left: espacio.lg + 2, bottom: 170, maxWidth: 180 },
  pie: { backgroundColor: color.verdePasto, paddingHorizontal: espacio.xl - 4, paddingBottom: espacio.md },

  marcador: { flexDirection: 'row', gap: espacio.md },
  dato: {
    flex: 1,
    backgroundColor: color.verdeHondo,
    borderRadius: radio.lg,
    paddingVertical: espacio.md,
    alignItems: 'center',
  },
  datoValor: { ...texto.titulo, color: color.verdePasto },
  datoEtiqueta: { ...texto.chico, color: color.menta },

  tabla: { alignSelf: 'stretch', gap: 6, backgroundColor: color.verdeHondo, borderRadius: radio.xl - 2, padding: espacio.lg },
  filaTabla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    borderRadius: radio.md - 4,
    paddingVertical: espacio.sm,
    paddingHorizontal: espacio.md,
  },
  filaMia: { backgroundColor: color.verdePasto },
  tintaMia: { color: color.verdeHondo },
  puesto: { fontFamily: fuente.titulo, fontSize: 14, color: color.menta, width: 18 },
  nombreTabla: { ...texto.cuerpoFuerte, color: color.papel, flex: 1 },
  cuentaTabla: { fontFamily: fuente.titulo, fontSize: 16, color: color.verdePasto },
}));
