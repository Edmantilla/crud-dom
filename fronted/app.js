// Importaciones
import { armarCiudades, armarGenero } from "./components/index.js";
import { validar } from "./helpers/validarFormulario.js";
import { ciudades, generos } from "./use-case/index.js";
import { createUser } from "./use-case/usuarios/createUser.js";

// variables
const formulario = document.querySelector('form');
const botonFormulario = document.querySelector(".btn");
const documento = document.querySelector("#documento");
const nombre = document.querySelector("#nombre");
const correo = document.querySelector("#correo");
const divGeneros = document.getElementById("generos");
const ciudad = document.querySelector("#ciudadId");
const listaUsuarios = document.querySelector("#listaUsuarios");

let ciudadesData = [];
let generosData = [];
let usuariosData = [];
let usuarioEditandoId = null;

const reglas = {
  documento: { required: true, min: 8, max: 10, mensaje: "El campo es obligatorio" },
  nombre: { required: true, mensaje: "El campo es obligatorio" },
  genero: { required: true, mensaje: "Por favor seleccione su genero" },
  ciudad: { required: true, mensaje: "Por favor seleccione su ciudad" },
  correo: { required: true, mensaje: "El campo es obligatorio" }
};

// Métodos

/**
 * Función para validar los campos del formulario formulario
 * 
 * @param {HTMLFormElement} form - Formulario a validar
 * @returns  {Object} - {esValido: boolean, documento: string, nombre: string, genero: string, ciuda: string, correo: string }
 */
const validarFormulario = (e) => {
  let respuesta = validar(e, reglas);

  documento.classList.remove('error')
  nombre.classList.remove('error')
  ciudad.classList.remove('error');
  divGeneros.classList.remove('error')
  correo.classList.remove('error')
  if (!respuesta.valido) {
    if (respuesta.errores.documento) {
      documento.classList.add('error')
    }
    if (respuesta.errores.nombre) {
      nombre.classList.add('error')
    }
    if (respuesta.errores.ciudad) {
      ciudad.classList.add('error')
    }
    if (respuesta.errores.genero) {
      divGeneros.classList.add('error')
    }
    if (respuesta.errores.correo) {
      correo.classList.add('error')
    }
  }
  if (!respuesta.valido) {
    return {
      esValido: respuesta.valido
    }
  } else {
    return {
      esValido: respuesta.valido,
      documento: documento.value,
      nombre: nombre.value,
      genero: e.querySelector('input[name="genero"]:checked').value,
      ciudad: ciudad.value,
      correo: correo.value
    }
  }
}

const getUsuarios = async () => {
  const solicitud = await fetch("http://localhost:3001/usuarios");
  const datos = await solicitud.json();
  return datos;
};

const deleteUser = async (id) => {
  await fetch(`http://localhost:3001/usuarios/${id}`, {
    method: "DELETE",
  });
};

const updateUser = async (id, documentoValor, nombreValor, generoValor, ciudadValor, correoValor) => {
  const solicitud = await fetch(`http://localhost:3001/usuarios/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id,
      documento: documentoValor,
      nombre: nombreValor,
      genero_id: Number(generoValor),
      ciudad_id: Number(ciudadValor),
      correo: correoValor,
    }),
  });

  return await solicitud.json();
};

const obtenerTextoGenero = (generoId) => {
  const generoEncontrado = generosData.find((item) => Number(item.id) === Number(generoId));
  return generoEncontrado ? generoEncontrado.genero : "Sin genero";
};

const obtenerTextoCiudad = (ciudadId) => {
  const ciudadEncontrada = ciudadesData.find((item) => Number(item.id) === Number(ciudadId));
  return ciudadEncontrada ? ciudadEncontrada.ciudad : "Sin ciudad";
};

const renderizarTarjetas = (usuarios) => {
  listaUsuarios.innerHTML = "";

  if (!usuarios.length) {
    const mensaje = document.createElement("p");
    mensaje.classList.add("sin-usuarios");
    mensaje.textContent = "No hay usuarios registrados.";
    listaUsuarios.append(mensaje);
    return;
  }

  const fragmento = document.createDocumentFragment();

  usuarios.forEach((usuario) => {
    const tarjeta = document.createElement("article");
    tarjeta.classList.add("tarjeta-usuario");

    const botonEliminar = document.createElement("button");
    botonEliminar.classList.add("btn-icono", "btn-eliminar");
    botonEliminar.setAttribute("data-accion", "eliminar");
    botonEliminar.setAttribute("data-id", String(usuario.id));
    botonEliminar.setAttribute("title", "Eliminar");
    botonEliminar.setAttribute("type", "button");
    botonEliminar.innerHTML = "&#128465;";
    botonEliminar.onclick = async () => {
      await deleteUser(Number(usuario.id));
      usuariosData = usuariosData.filter((item) => Number(item.id) !== Number(usuario.id));
      if (usuarioEditandoId === Number(usuario.id)) {
        formulario.reset();
        limpiarModoEdicion();
      }
      renderizarTarjetas(usuariosData);
    };

    const titulo = document.createElement("h3");
    titulo.textContent = usuario.nombre;

    const parrafoDocumento = document.createElement("p");
    const textoDocumento = document.createElement("strong");
    textoDocumento.textContent = "Documento: ";
    parrafoDocumento.append(textoDocumento, document.createTextNode(usuario.documento));

    const parrafoCorreo = document.createElement("p");
    const textoCorreo = document.createElement("strong");
    textoCorreo.textContent = "Correo: ";
    parrafoCorreo.append(textoCorreo, document.createTextNode(usuario.correo));

    const parrafoGenero = document.createElement("p");
    const textoGenero = document.createElement("strong");
    textoGenero.textContent = "Genero: ";
    parrafoGenero.append(textoGenero, document.createTextNode(obtenerTextoGenero(usuario.genero_id)));

    const parrafoCiudad = document.createElement("p");
    const textoCiudad = document.createElement("strong");
    textoCiudad.textContent = "Ciudad: ";
    parrafoCiudad.append(textoCiudad, document.createTextNode(obtenerTextoCiudad(usuario.ciudad_id)));

    const botonEditar = document.createElement("button");
    botonEditar.classList.add("btn-icono", "btn-editar");
    botonEditar.setAttribute("data-accion", "editar");
    botonEditar.setAttribute("data-id", String(usuario.id));
    botonEditar.setAttribute("title", "Editar");
    botonEditar.setAttribute("type", "button");
    botonEditar.innerHTML = "&#9998;";
    botonEditar.onclick = () => {
      cargarUsuarioEnFormulario(usuario);
    };

    tarjeta.append(
      botonEliminar,
      titulo,
      parrafoDocumento,
      parrafoCorreo,
      parrafoGenero,
      parrafoCiudad,
      botonEditar,
    );

    fragmento.append(tarjeta);
  });

  listaUsuarios.append(fragmento);
};

const cargarUsuarios = async () => {
  usuariosData = await getUsuarios();
  renderizarTarjetas(usuariosData);
};

const cargarUsuarioEnFormulario = (usuario) => {
  documento.value = usuario.documento;
  nombre.value = usuario.nombre;
  correo.value = usuario.correo;
  ciudad.value = String(usuario.ciudad_id);
  const generoSeleccionado = formulario.querySelector(`input[name="genero"][value="${usuario.genero_id}"]`);
  if (generoSeleccionado) {
    generoSeleccionado.checked = true;
  }
  usuarioEditandoId = usuario.id;
  botonFormulario.textContent = "Actualizar";
};

const limpiarModoEdicion = () => {
  usuarioEditandoId = null;
  botonFormulario.textContent = "Enviar";
};

// Eventos
document.addEventListener("DOMContentLoaded", async () => {
  ciudadesData = await ciudades();
  generosData = await generos();
  armarGenero(divGeneros, generosData);
  armarCiudades(ciudad, ciudadesData);
  await cargarUsuarios();
})

formulario.addEventListener("submit", async (e) => {
  e.preventDefault()
  const { esValido, documento, nombre, genero, ciudad, correo } = validarFormulario(e.target);
  if (!esValido) return;

  if (usuarioEditandoId) {
    const usuarioActualizado = await updateUser(usuarioEditandoId, documento, nombre, genero, ciudad, correo);
    usuariosData = usuariosData.map((item) =>
      Number(item.id) === Number(usuarioEditandoId) ? usuarioActualizado : item,
    );
  } else {
    const nuevoUsuario = await createUser(documento, nombre, genero, ciudad, correo);
    usuariosData.push(nuevoUsuario);
  }

  formulario.reset();
  limpiarModoEdicion();
  renderizarTarjetas(usuariosData);
});