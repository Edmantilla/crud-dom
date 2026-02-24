export const createUser = async (documento, nombre, genero, ciudad, correo) => {
  const solicitud = await fetch("http://localhost:3001/usuarios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documento,
      nombre,
      genero_id: Number(genero),
      ciudad_id: Number(ciudad),
      correo,
    }),
  });

  return await solicitud.json();
};