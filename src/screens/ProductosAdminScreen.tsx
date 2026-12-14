// PANTALLA "ADMINISTRAR PRODUCTOS" (solo administrador)
//
// CRUD completo sobre la tabla "productos" de Supabase:
//   - Ver la lista
//   - Crear un producto nuevo (botón "+ Nuevo producto")
//   - Editar un producto (botón "Editar")
//   - Eliminar un producto, con confirmación (botón "Eliminar")
// Al crear un producto también se agrega su fila al inventario (local storage).
// La imagen del producto es una URL opcional; si no hay, se usa el emoji.

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import BotonIcono from '../components/BotonIcono';
import Rejilla from '../components/Rejilla';
import ImagenProducto from '../components/ImagenProducto'; // NUEVO
import { useTema } from '../theme/TemaContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { categorias } from '../data/categorias';
import { Extra, Producto } from '../data/productos';
import { crearSlug, DatosProducto, useProductos } from '../context/ProductosContext';
import { useInventario } from '../context/InventarioContext';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

// Las categorías donde se puede guardar un producto ("Más vendidos" no es una categoría real)
const categoriasReales = categorias.filter((c) => c.id !== 'masvendidos');

// ---------- Un campo de texto del formulario ----------

type CampoProps = {
  etiqueta: string;
  valor: string;
  alCambiar: (texto: string) => void;
  error: string;
  placeholder: string;
  teclado?: 'default' | 'decimal-pad' | 'number-pad' | 'url'; // NUEVO: 'url'
  varias?: boolean;
};

function Campo({ etiqueta, valor, alCambiar, error, placeholder, teclado = 'default', varias = false }: CampoProps) {
  const { colores } = useTema();

  let colorBorde = colores.borde;
  if (error !== '') {
    colorBorde = colores.rojo;
  }

  // En el campo de URL no se pone mayúscula automática ni se corrige el texto
  let mayusculas: 'none' | 'sentences' = 'sentences';
  if (teclado === 'url') {
    mayusculas = 'none';
  }

  return (
    <View style={estilos.campo}>
      <Text style={[estilos.etiquetaCampo, { color: colores.texto }]}>{etiqueta}</Text>
      <TextInput
        value={valor}
        onChangeText={alCambiar}
        placeholder={placeholder}
        placeholderTextColor={colores.textoSuave}
        keyboardType={teclado}
        autoCapitalize={mayusculas}
        autoCorrect={teclado !== 'url'}
        multiline={varias}
        accessibilityLabel={etiqueta}
        style={[
          estilos.entrada,
          varias && estilos.entradaGrande,
          { backgroundColor: colores.tarjeta, borderColor: colorBorde, color: colores.texto },
        ]}
      />
      {error !== '' && <Text style={[estilos.error, { color: colores.rojo }]}>{error}</Text>}
    </View>
  );
}

// ---------- Formulario (sirve para crear y para editar) ----------

type FilaExtra = { nombre: string; precio: string };

type FormularioProps = {
  producto: Producto | null; // null = producto nuevo
  alTerminar: (texto: string, esError: boolean) => void;
  alCancelar: () => void;
};

function FormularioProducto({ producto, alTerminar, alCancelar }: FormularioProps) {
  const { colores } = useTema();
  const { agregarProducto, editarProducto } = useProductos();
  const { agregarItem } = useInventario();

  const esNuevo = producto === null;

  // Valores iniciales: vacíos si es nuevo, o los del producto si se edita
  let nombreInicial = '';
  let descripcionInicial = '';
  let detalleInicial = '';
  let emojiInicial = '';
  let imagenInicial = ''; // NUEVO
  let precioInicial = '';
  let categoriaInicial = categoriasReales[0].id;
  let disponibleInicial = true;
  let extrasIniciales: FilaExtra[] = [];

  if (producto !== null) {
    nombreInicial = producto.nombre;
    descripcionInicial = producto.descripcion;
    if (producto.detalle) {
      detalleInicial = producto.detalle;
    }
    emojiInicial = producto.emoji;
    if (producto.imagen) {
      imagenInicial = producto.imagen; // NUEVO
    }
    precioInicial = String(producto.precio);
    categoriaInicial = producto.categoriaId;
    disponibleInicial = producto.disponible;
    extrasIniciales = producto.extras.map((e) => ({ nombre: e.nombre, precio: String(e.precio) }));
  }

  const [nombre, setNombre] = useState(nombreInicial);
  const [descripcion, setDescripcion] = useState(descripcionInicial);
  const [detalle, setDetalle] = useState(detalleInicial);
  const [emoji, setEmoji] = useState(emojiInicial);
  const [imagen, setImagen] = useState(imagenInicial); // NUEVO: ahora arranca con el valor del producto
  const [precio, setPrecio] = useState(precioInicial);
  const [categoriaId, setCategoriaId] = useState(categoriaInicial);
  const [disponible, setDisponible] = useState(disponibleInicial);
  const [extras, setExtras] = useState<FilaExtra[]>(extrasIniciales);
  const [stock, setStock] = useState('10');
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState({
    nombre: '',
    descripcion: '',
    emoji: '',
    imagen: '', // NUEVO
    precio: '',
    stock: '',
    extras: '',
  });

  // ----- Extras -----
  const agregarFilaExtra = () => {
    setExtras([...extras, { nombre: '', precio: '' }]);
  };

  const quitarFilaExtra = (posicion: number) => {
    setExtras(extras.filter((e, i) => i !== posicion));
  };

  const cambiarExtra = (posicion: number, campo: 'nombre' | 'precio', texto: string) => {
    setExtras(extras.map((e, i) => (i === posicion ? { ...e, [campo]: texto } : e)));
  };

  // ----- Guardar -----
  const guardar = async () => {
    const nuevos = { nombre: '', descripcion: '', emoji: '', imagen: '', precio: '', stock: '', extras: '' };

    // Datos requeridos
    if (nombre.trim().length < 3) {
      nuevos.nombre = 'Escribe el nombre (mínimo 3 letras).';
    }
    if (descripcion.trim() === '') {
      nuevos.descripcion = 'Escribe una descripción corta.';
    }
    if (emoji.trim() === '') {
      nuevos.emoji = 'Escribe un emoji (se usa si la imagen no carga).';
    }

    // NUEVO: la URL de la imagen es opcional, pero si se escribe debe empezar con http
    const urlLimpia = imagen.trim();
    if (urlLimpia !== '' && !/^https?:\/\/\S+$/i.test(urlLimpia)) {
      nuevos.imagen = 'La URL debe empezar con http:// o https:// y no llevar espacios.';
    }

    // Tipo de dato: el precio es un número mayor que 0, con máximo 2 decimales
    const precioLimpio = precio.trim().replace(',', '.');
    const precioValido = /^\d+(\.\d{1,2})?$/.test(precioLimpio) && Number(precioLimpio) > 0;
    if (!precioValido) {
      nuevos.precio = 'Escribe un precio válido, por ejemplo 45 o 45.50.';
    }

    // Las piezas iniciales solo se piden al crear
    if (esNuevo && !/^\d+$/.test(stock.trim())) {
      nuevos.stock = 'Escribe las piezas iniciales (número entero).';
    }

    // Cada extra necesita nombre y un precio válido
    const extrasListos: Extra[] = [];
    extras.forEach((fila) => {
      const precioExtra = fila.precio.trim().replace(',', '.');
      const extraValido =
        fila.nombre.trim() !== '' && /^\d+(\.\d{1,2})?$/.test(precioExtra) && crearSlug(fila.nombre) !== '';
      if (!extraValido) {
        nuevos.extras = 'Cada extra necesita nombre y precio (o quítalo).';
      } else {
        extrasListos.push({
          id: crearSlug(fila.nombre),
          nombre: fila.nombre.trim(),
          precio: Number(precioExtra),
        });
      }
    });

    setErrores(nuevos);

    const hayError =
      nuevos.nombre !== '' ||
      nuevos.descripcion !== '' ||
      nuevos.emoji !== '' ||
      nuevos.imagen !== '' ||
      nuevos.precio !== '' ||
      nuevos.stock !== '' ||
      nuevos.extras !== '';
    if (hayError) {
      return;
    }

    const datos: DatosProducto = {
      categoriaId: categoriaId,
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      detalle: detalle.trim(),
      emoji: emoji.trim(),
      imagen: urlLimpia, // NUEVO
      precio: Number(precioLimpio),
      disponible: disponible,
      extras: extrasListos,
    };

    setGuardando(true);

    if (producto === null) {
      // CREATE: se guarda en la nube y se agrega al inventario
      const resultado = await agregarProducto(datos);
      setGuardando(false);
      if (resultado.error !== '') {
        alTerminar(resultado.error, true);
        return;
      }
      agregarItem(resultado.id, Number(stock.trim()));
      alTerminar('Producto agregado: ' + datos.nombre, false);
    } else {
      // UPDATE
      const mensajeError = await editarProducto(producto.id, datos);
      setGuardando(false);
      if (mensajeError !== '') {
        alTerminar(mensajeError, true);
        return;
      }
      alTerminar('Producto actualizado: ' + datos.nombre, false);
    }
  };

  let titulo = 'Editar producto';
  let subtitulo = 'Modificar datos';
  if (esNuevo) {
    titulo = 'Nuevo producto';
    subtitulo = 'Alta en el menú';
  }

  return (
    <View style={estilos.formulario}>
      <View style={estilos.encabezado}>
        <BotonIcono icono={iconoAtras} estilo="suave" alPresionar={alCancelar} />
        <View>
          <Text style={[estilos.titulo, { color: colores.texto }]}>{titulo}</Text>
          <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>{subtitulo}</Text>
        </View>
      </View>

      <Campo etiqueta="Nombre" valor={nombre} alCambiar={setNombre} error={errores.nombre} placeholder="Ej. Café moka" />
      <Campo
        etiqueta="Descripción corta"
        valor={descripcion}
        alCambiar={setDescripcion}
        error={errores.descripcion}
        placeholder="Se ve en la lista del menú"
      />
      <Campo
        etiqueta="Descripción larga (opcional)"
        valor={detalle}
        alCambiar={setDetalle}
        error=""
        placeholder="Se ve en el detalle del producto"
        varias={true}
      />
      <Campo etiqueta="Emoji" valor={emoji} alCambiar={setEmoji} error={errores.emoji} placeholder="☕" />

      {/* NUEVO: URL de la imagen */}
      <Campo
        etiqueta="URL de la imagen (opcional)"
        valor={imagen}
        alCambiar={setImagen}
        error={errores.imagen}
        placeholder="https://ejemplo.com/foto.jpg"
        teclado="url"
      />
      {imagen.trim() !== '' && (
        <View style={[estilos.vistaPrevia, { backgroundColor: colores.tarjetaSuave }]}>
          <ImagenProducto imagen={imagen.trim()} emoji={emoji.trim() || '🖼️'} tamano={96} tamanoEmoji={44} />
        </View>
      )}

      <Campo
        etiqueta="Precio ($)"
        valor={precio}
        alCambiar={setPrecio}
        error={errores.precio}
        placeholder="45"
        teclado="decimal-pad"
      />

      {esNuevo && (
        <Campo
          etiqueta="Piezas iniciales en inventario"
          valor={stock}
          alCambiar={setStock}
          error={errores.stock}
          placeholder="10"
          teclado="number-pad"
        />
      )}

      {/* Categoría */}
      <View style={estilos.campo}>
        <Text style={[estilos.etiquetaCampo, { color: colores.texto }]}>Categoría</Text>
        <View style={estilos.filaChips}>
          {categoriasReales.map((c) => {
            const estaElegida = categoriaId === c.id;

            let colorFondo = colores.tarjetaSuave;
            let colorBorde = colores.borde;
            let colorTexto = colores.texto;
            if (estaElegida) {
              colorFondo = colores.principal;
              colorBorde = colores.principal;
              colorTexto = colores.sobrePrincipal;
            }

            return (
              <Pressable
                key={c.id}
                onPress={() => setCategoriaId(c.id)}
                accessibilityRole="button"
                accessibilityLabel={'Categoría ' + c.nombre}
                style={[estilos.chip, { backgroundColor: colorFondo, borderColor: colorBorde }]}
              >
                <Text style={[estilos.textoChip, { color: colorTexto }]}>{c.nombre}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Disponible en el menú */}
      <View style={estilos.filaSwitch}>
        <Text style={[estilos.etiquetaCampo, { color: colores.texto }]}>Disponible en el menú</Text>
        <Switch
          value={disponible}
          onValueChange={setDisponible}
          trackColor={{ false: colores.borde, true: colores.principal }}
          thumbColor={disponible ? colores.sobrePrincipal : colores.textoSuave}
          accessibilityLabel="Disponible en el menú"
        />
      </View>

      {/* Extras */}
      <View style={estilos.campo}>
        <Text style={[estilos.etiquetaCampo, { color: colores.texto }]}>Extras (opcional)</Text>
        {extras.map((fila, posicion) => (
          <View key={posicion} style={estilos.filaExtra}>
            <TextInput
              value={fila.nombre}
              onChangeText={(texto) => cambiarExtra(posicion, 'nombre', texto)}
              placeholder="Nombre"
              placeholderTextColor={colores.textoSuave}
              accessibilityLabel={'Nombre del extra ' + (posicion + 1)}
              style={[
                estilos.entrada,
                estilos.extraNombre,
                { backgroundColor: colores.tarjeta, borderColor: colores.borde, color: colores.texto },
              ]}
            />
            <TextInput
              value={fila.precio}
              onChangeText={(texto) => cambiarExtra(posicion, 'precio', texto)}
              placeholder="$"
              placeholderTextColor={colores.textoSuave}
              keyboardType="decimal-pad"
              accessibilityLabel={'Precio del extra ' + (posicion + 1)}
              style={[
                estilos.entrada,
                estilos.extraPrecio,
                { backgroundColor: colores.tarjeta, borderColor: colores.borde, color: colores.texto },
              ]}
            />
            <Pressable
              onPress={() => quitarFilaExtra(posicion)}
              accessibilityRole="button"
              accessibilityLabel={'Quitar extra ' + (posicion + 1)}
              style={[estilos.botonQuitar, { backgroundColor: colores.rojoFondo }]}
            >
              <Text style={[estilos.textoQuitar, { color: colores.rojo }]}>✕</Text>
            </Pressable>
          </View>
        ))}
        {errores.extras !== '' && <Text style={[estilos.error, { color: colores.rojo }]}>{errores.extras}</Text>}
        <Boton texto="+ Agregar extra" variante="suave" alPresionar={agregarFilaExtra} />
      </View>

      <Boton
        texto={guardando ? 'Guardando...' : 'Guardar producto'}
        alPresionar={guardar}
        desactivado={guardando}
      />
      <Boton texto="Cancelar" variante="suave" alPresionar={alCancelar} />
    </View>
  );
}

// ---------- Tarjeta de un producto en la lista ----------

type TarjetaProps = {
  producto: Producto;
  confirmando: boolean;
  alEditar: () => void;
  alPedirEliminar: () => void;
  alConfirmarEliminar: () => void;
  alCancelarEliminar: () => void;
};

function TarjetaProductoAdmin({
  producto,
  confirmando,
  alEditar,
  alPedirEliminar,
  alConfirmarEliminar,
  alCancelarEliminar,
}: TarjetaProps) {
  const { colores } = useTema();

  const categoria = categorias.find((c) => c.id === producto.categoriaId);
  let nombreCategoria = producto.categoriaId;
  if (categoria) {
    nombreCategoria = categoria.nombre;
  }

  let textoEstado = 'En el menú';
  let colorFondoEstado = colores.verdeFondo;
  let colorTextoEstado = colores.verde;
  if (!producto.disponible) {
    textoEstado = 'Oculto';
    colorFondoEstado = colores.tarjetaSuave;
    colorTextoEstado = colores.textoSuave;
  }

  return (
    <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
      <View style={estilos.filaTarjeta}>
        <View style={[estilos.imagen, { backgroundColor: colores.tarjetaSuave }]}>
          {/* NUEVO: foto si hay URL, si no el emoji */}
          <ImagenProducto imagen={producto.imagen} emoji={producto.emoji} tamano={56} tamanoEmoji={28} />
        </View>

        <View style={estilos.info}>
          <Text style={[estilos.nombre, { color: colores.texto }]}>{producto.nombre}</Text>
          <Text style={[estilos.categoria, { color: colores.textoSuave }]}>
            {nombreCategoria} · ${producto.precio}
          </Text>
          <View style={[estilos.etiqueta, { backgroundColor: colorFondoEstado }]}>
            <Text style={[estilos.textoEtiqueta, { color: colorTextoEstado }]}>{textoEstado}</Text>
          </View>
        </View>
      </View>

      {!confirmando && (
        <View style={estilos.filaBotones}>
          <View style={estilos.botonMitad}>
            <Boton texto="Editar" variante="suave" alPresionar={alEditar} />
          </View>
          <View style={estilos.botonMitad}>
            <Boton texto="Eliminar" variante="suave" alPresionar={alPedirEliminar} />
          </View>
        </View>
      )}

      {confirmando && (
        <View style={[estilos.confirmacion, { backgroundColor: colores.rojoFondo }]}>
          <Text style={[estilos.textoConfirmacion, { color: colores.rojo }]}>
            ¿Eliminar "{producto.nombre}"? No se puede deshacer.
          </Text>
          <Boton texto="Sí, eliminar" alPresionar={alConfirmarEliminar} />
          <Boton texto="Cancelar" variante="suave" alPresionar={alCancelarEliminar} />
        </View>
      )}
    </View>
  );
}

// ---------- Pantalla ----------

type Props = { alVolver: () => void };

export default function ProductosAdminScreen({ alVolver }: Props) {
  const { colores } = useTema();
  const { productos, cargando, errorConexion, eliminarProducto } = useProductos();
  const { quitarItem } = useInventario();
  const { elegir } = useDiseno();

  const columnas = elegir(1, 2, 2);

  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [confirmandoId, setConfirmandoId] = useState('');
  const [aviso, setAviso] = useState({ texto: '', esError: false });

  const mostrandoFormulario = creando || editando !== null;

  // Al terminar de guardar: volver a la lista y mostrar el aviso
  const terminarFormulario = (texto: string, esError: boolean) => {
    setAviso({ texto: texto, esError: esError });
    if (!esError) {
      setCreando(false);
      setEditando(null);
    }
  };

  // Al cancelar: volver a la lista
  const cancelarFormulario = () => {
    setCreando(false);
    setEditando(null);
  };

  // DELETE (ya confirmado)
  const confirmarEliminar = async (producto: Producto) => {
    const mensajeError = await eliminarProducto(producto.id);
    setConfirmandoId('');
    if (mensajeError !== '') {
      setAviso({ texto: mensajeError, esError: true });
      return;
    }
    quitarItem(producto.id); // también sale del inventario
    setAviso({ texto: 'Producto eliminado: ' + producto.nombre, esError: false });
  };

  let colorFondoAviso = colores.verdeFondo;
  let colorTextoAviso = colores.verde;
  if (aviso.esError) {
    colorFondoAviso = colores.rojoFondo;
    colorTextoAviso = colores.rojo;
  }

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {mostrandoFormulario ? (
          <FormularioProducto
            producto={editando}
            alTerminar={terminarFormulario}
            alCancelar={cancelarFormulario}
          />
        ) : (
          <>
            {/* Encabezado */}
            <View style={estilos.encabezado}>
              <BotonIcono icono={iconoAtras} estilo="suave" alPresionar={alVolver} />
              <View>
                <Text style={[estilos.titulo, { color: colores.texto }]}>Productos</Text>
                <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                  Administrar el menú ({productos.length})
                </Text>
              </View>
            </View>

            {errorConexion !== '' && (
              <View style={[estilos.aviso, { backgroundColor: colores.amarilloFondo }]}>
                <Text style={[estilos.textoAviso, { color: colores.amarillo }]}>
                  {errorConexion} Se muestra el menú de respaldo.
                </Text>
              </View>
            )}

            {aviso.texto !== '' && (
              <View style={[estilos.aviso, { backgroundColor: colorFondoAviso }]}>
                <Text style={[estilos.textoAviso, { color: colorTextoAviso }]}>{aviso.texto}</Text>
              </View>
            )}

            <Boton
              texto="+ Nuevo producto"
              alPresionar={() => {
                setAviso({ texto: '', esError: false });
                setCreando(true);
              }}
            />

            {cargando && <Text style={[estilos.vacio, { color: colores.textoSuave }]}>Cargando productos...</Text>}

            <Rejilla columnas={columnas}>
              {productos.map((producto) => (
                <TarjetaProductoAdmin
                  key={producto.id}
                  producto={producto}
                  confirmando={confirmandoId === producto.id}
                  alEditar={() => {
                    setAviso({ texto: '', esError: false });
                    setEditando(producto);
                  }}
                  alPedirEliminar={() => setConfirmandoId(producto.id)}
                  alConfirmarEliminar={() => confirmarEliminar(producto)}
                  alCancelarEliminar={() => setConfirmandoId('')}
                />
              ))}
            </Rejilla>
          </>
        )}
      </ScrollView>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenido: {
    padding: 20,
    gap: 14,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 6,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
  aviso: {
    padding: 14,
    borderRadius: 14,
  },
  textoAviso: {
    fontFamily: fuentes.negrita,
    fontSize: 15,
  },
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    textAlign: 'center',
    marginVertical: 20,
  },
  tarjeta: {
    flex: 1,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
  },
  filaTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  imagen: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // NUEVO: la foto respeta las esquinas redondeadas
  },
  vistaPrevia: {
    alignSelf: 'flex-start',
    width: 96,
    height: 96,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  nombre: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  categoria: {
    fontFamily: fuentes.media,
    fontSize: 14,
  },
  etiqueta: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  textoEtiqueta: {
    fontFamily: fuentes.negrita,
    fontSize: 12,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 10,
  },
  botonMitad: {
    flex: 1,
  },
  confirmacion: {
    padding: 12,
    borderRadius: 14,
    gap: 10,
  },
  textoConfirmacion: {
    fontFamily: fuentes.negrita,
    fontSize: 15,
  },
  formulario: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    gap: 14,
  },
  campo: {
    gap: 6,
  },
  etiquetaCampo: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  entrada: {
    fontFamily: fuentes.normal,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  entradaGrande: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  error: {
    fontFamily: fuentes.media,
    fontSize: 13,
  },
  filaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
  },
  textoChip: {
    fontFamily: fuentes.seminegrita,
    fontSize: 14,
  },
  filaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filaExtra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  extraNombre: {
    flex: 1,
  },
  extraPrecio: {
    width: 80,
  },
  botonQuitar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoQuitar: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
  },
});