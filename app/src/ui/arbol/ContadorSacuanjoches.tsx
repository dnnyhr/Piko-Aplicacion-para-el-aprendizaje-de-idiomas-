/**
 * La pastilla con las sacuanjoches del estudiante, en verde hondo sobre la banda
 * de color. Va en las cabeceras para
 * que el total esté siempre a la vista; tocarla lleva al perfil.
 */

import { Pressable, Text, View } from 'react-native';
import { espacio, fuente, radio } from '../tokens';
import { Flor } from '../components/Flor';
import { crearEstilos, useColor } from '../tema';

export interface ContadorSacuanjochesProps {
  total: number;
  onPress?: () => void;
}

export function ContadorSacuanjoches({ total, onPress }: ContadorSacuanjochesProps) {
  const styles = useEstilos();
  const color = useColor();
  const contenido = (
    <View style={styles.pastilla}>
      <Flor tam={18} petalo={color.papel} />
      <Text style={styles.numero}>{total}</Text>
    </View>
  );
  if (!onPress) return contenido;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`Tenés ${total} sacuanjoches. Ver mi árbol`}
    >
      {contenido}
    </Pressable>
  );
}

const useEstilos = crearEstilos((color) => ({
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.xs,
    backgroundColor: color.verdeHondo,
    borderRadius: radio.redondo,
    paddingVertical: 7,
    paddingLeft: 10,
    paddingRight: 13,
  },
  numero: { fontFamily: fuente.titulo, fontSize: 17, color: color.verdePasto },
}));
