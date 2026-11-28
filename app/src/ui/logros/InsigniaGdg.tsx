/**
 * La insignia de Piko GDG Managua (Bits & Builds).
 *
 * Una placa de esquinas suaves, como las tarjetas del rediseño, con cuatro
 * bloques de color en las esquinas —los «bits» con que se arma algo— en los
 * colores de la comunidad de desarrolladores: azul, rojo, amarillo y verde. En
 * el medio, Piko feliz en un aro blanco; abajo, la cinta de «MANAGUA». No copia
 * ningún logo: es un dibujo propio de Piko para el evento.
 */

import { Image, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Sacuanjoche } from '../arbol/Sacuanjoche';
import { Candado, GRIS } from './Insignia';
import { crearEstilos } from '../tema';

const PIKO = require('../../../assets/piko/alegre.png');

const AZUL = '#4285F4';
const ROJO = '#EA4335';
const AMARILLO = '#FBBC04';
const VERDE = '#34A853';
const TINTA = '#1A2B4C';

export function InsigniaGdg({ desbloqueado, tam = 88 }: { desbloqueado: boolean; tam?: number }) {
  const styles = useEstilos();
  const alto = tam * 1.12;
  const c = (hex: string) => (desbloqueado ? hex : GRIS.aroHondo);
  const fondo = desbloqueado ? TINTA : GRIS.aro;
  const blanco = desbloqueado ? '#FFFFFF' : GRIS.centro;
  const cara = tam * 0.4;

  return (
    <View style={{ width: tam, height: alto }} accessibilityLabel="Piko GDG Managua">
      <Svg width={tam} height={alto} viewBox="0 0 100 112">
        {/* La placa */}
        <Rect x={6} y={6} width={88} height={88} rx={24} fill={fondo} />

        {/* Los cuatro bits, uno por esquina */}
        <Rect x={14} y={14} width={22} height={22} rx={7} fill={c(AZUL)} />
        <Rect x={64} y={14} width={22} height={22} rx={7} fill={c(ROJO)} />
        <Rect x={14} y={58} width={22} height={22} rx={7} fill={c(AMARILLO)} />
        <Rect x={64} y={58} width={22} height={22} rx={7} fill={c(VERDE)} />

        {/* Pistas que unen los bits con Piko: lo que se construye junto */}
        <G stroke={desbloqueado ? '#7FA7E8' : '#D9D3C8'} strokeWidth={2} strokeLinecap="round" fill="none">
          <Path d="M36 25 H42" />
          <Path d="M64 25 H58" />
          <Path d="M36 69 H42" />
          <Path d="M64 69 H58" />
        </G>

        {/* El aro de Piko */}
        <Circle cx={50} cy={47} r={21} fill={blanco} stroke={c(AZUL)} strokeWidth={3} />

        {/* La cinta */}
        <Rect x={14} y={84} width={72} height={18} rx={9} fill={desbloqueado ? '#FFFFFF' : GRIS.cinta} />
        <SvgText
          x={50}
          y={97}
          fontSize={10.5}
          fontWeight="bold"
          fill={desbloqueado ? TINTA : '#8F877A'}
          textAnchor="middle"
          letterSpacing={1.6}
        >
          MANAGUA
        </SvgText>
      </Svg>

      <View style={[styles.cara, { width: cara, height: cara, borderRadius: cara / 2, left: tam / 2 - cara / 2, top: tam * 0.47 - cara / 2 }]}>
        <Image
          source={PIKO}
          resizeMode="contain"
          style={{ width: cara * 1.7, height: cara * 2.6, marginLeft: -cara * 0.36, marginTop: -cara * 0.12, opacity: desbloqueado ? 1 : 0.25 }}
        />
      </View>

      <View style={[styles.flor, { left: tam / 2 - tam * 0.11, top: -tam * 0.05 }]}>
        <Sacuanjoche tam={tam * 0.22} />
      </View>

      {!desbloqueado && (
        <View style={{ position: 'absolute', right: tam * 0.06, top: tam * 0.56 }}>
          <Candado tam={tam * 0.3} />
        </View>
      )}
    </View>
  );
}

const useEstilos = crearEstilos(() => ({
  cara: { position: 'absolute', overflow: 'hidden', alignItems: 'flex-start' },
  flor: { position: 'absolute' },
}));
