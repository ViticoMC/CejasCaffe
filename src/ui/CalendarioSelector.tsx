import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, espaciado, radio } from '../theme/tokens';
import { fuentes, tipografia } from '../theme/typography';

const DIAS_SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function inicioDia(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

function mismaFecha(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

interface Props {
  valor: Date;
  onChange: (fecha: Date) => void;
}

export function CalendarioSelector({ valor, onChange }: Props) {
  const [mesVisible, setMesVisible] = useState(
    () => new Date(valor.getFullYear(), valor.getMonth(), 1)
  );
  const hoy = inicioDia(new Date());
  const seleccionada = inicioDia(valor);

  const celdas = useMemo(() => {
    const anio = mesVisible.getFullYear();
    const mes = mesVisible.getMonth();
    const offsetInicio = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();
    const lista: (Date | null)[] = [];
    for (let i = 0; i < offsetInicio; i++) lista.push(null);
    for (let d = 1; d <= diasEnMes; d++) lista.push(new Date(anio, mes, d));
    while (lista.length % 7 !== 0) lista.push(null);
    return lista;
  }, [mesVisible]);

  const cambiarMes = (delta: number) => {
    setMesVisible((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  };

  const semanas = useMemo(() => {
    const filas: (Date | null)[][] = [];
    for (let i = 0; i < celdas.length; i += 7) filas.push(celdas.slice(i, i + 7));
    return filas;
  }, [celdas]);

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
          onPress={() => cambiarMes(-1)}
          style={estilos.botonNavegacion}
        >
          <Feather name="chevron-left" size={20} color={colores.brand.primary} />
        </Pressable>
        <Text style={estilos.tituloMes}>
          {MESES_LARGOS[mesVisible.getMonth()]} {mesVisible.getFullYear()}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes siguiente"
          onPress={() => cambiarMes(1)}
          style={estilos.botonNavegacion}
        >
          <Feather name="chevron-right" size={20} color={colores.brand.primary} />
        </Pressable>
      </View>
      <View style={estilos.filaDiasSemana}>
        {DIAS_SEMANA.map((d, i) => (
          <View key={`${d}-${i}`} style={estilos.celda}>
            <Text style={estilos.diaSemana}>{d}</Text>
          </View>
        ))}
      </View>
      {semanas.map((semana, iSemana) => (
        <View key={iSemana} style={estilos.filaSemana}>
          {semana.map((dia, iDia) => {
            if (dia == null) {
              return <View key={`vacio-${iSemana}-${iDia}`} style={estilos.celda} />;
            }
            const esHoy = mismaFecha(dia, hoy);
            const esSeleccionada = mismaFecha(dia, seleccionada);
            return (
              <Pressable
                key={dia.toISOString()}
                accessibilityRole="button"
                accessibilityLabel={`${dia.getDate()} ${MESES_LARGOS[dia.getMonth()]} ${dia.getFullYear()}`}
                accessibilityState={{ selected: esSeleccionada }}
                onPress={() => onChange(dia)}
                style={[estilos.celda, estilos.botonDia, esSeleccionada && estilos.diaSeleccionado]}
              >
                <Text
                  style={[
                    estilos.textoDia,
                    esHoy && !esSeleccionada && estilos.textoHoy,
                    esSeleccionada && estilos.textoSeleccionado,
                  ]}
                >
                  {dia.getDate()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    backgroundColor: colores.bg.subtle,
    borderRadius: radio.lg,
    padding: espaciado.md,
    gap: espaciado.sm,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloMes: {
    fontFamily: fuentes.outfitSemiBold,
    fontSize: 15,
    color: colores.texto.primary,
    textTransform: 'capitalize',
  },
  botonNavegacion: {
    width: 36,
    height: 36,
    borderRadius: radio.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filaDiasSemana: {
    flexDirection: 'row',
  },
  filaSemana: {
    flexDirection: 'row',
  },
  celda: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diaSemana: {
    fontFamily: fuentes.outfitSemiBold,
    fontSize: 11,
    color: colores.texto.muted,
  },
  botonDia: {
    borderRadius: radio.pill,
  },
  diaSeleccionado: {
    backgroundColor: colores.brand.primary,
  },
  textoDia: {
    fontFamily: fuentes.outfitRegular,
    fontSize: 14,
    color: colores.texto.primary,
  },
  textoHoy: {
    fontFamily: fuentes.outfitSemiBold,
    color: colores.brand.primary,
  },
  textoSeleccionado: {
    fontFamily: fuentes.outfitSemiBold,
    color: colores.texto.onBrand,
  },
});
