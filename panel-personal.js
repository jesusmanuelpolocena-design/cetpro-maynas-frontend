const API_URL = "https://cetpro-maynas-api.onrender.com";
const CLAVE_AUTORIZACION_PERSONAL = "cetpro_autorizacion_personal";

const formLogin = document.getElementById("formLoginPersonal");
const botonIngresar = formLogin.querySelector('button[type="submit"]');
const errorLogin = document.getElementById("errorLogin");

function codificarCredenciales(usuario, clave) {
  const bytes = new TextEncoder().encode(`${usuario}:${clave}`);
  const binario = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return `Basic ${btoa(binario)}`;
}

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorLogin.hidden = true;
  botonIngresar.disabled = true;
  botonIngresar.textContent = "Verificando...";

  const usuario = document.getElementById("usuarioPersonal").value.trim();
  const clave = document.getElementById("clavePersonal").value;
  const autorizacion = codificarCredenciales(usuario, clave);

  try {
    const respuesta = await fetch(`${API_URL}/api/personal/login`, {
      method: "POST",
      headers: { Authorization: autorizacion }
    });
    if (respuesta.status === 401) {
      throw new Error("Los datos ingresados son incorrectos.");
    }

    const tipoContenido = respuesta.headers.get("content-type") || "";
    if (!tipoContenido.toLowerCase().includes("application/json")) {
      if (respuesta.status === 404 || respuesta.status === 405) {
        throw new Error("La API publicada aún no tiene habilitado el acceso de personal. Debe desplegarse la versión actualizada del backend.");
      }
      throw new Error(`El servidor devolvió una respuesta no válida (HTTP ${respuesta.status}).`);
    }

    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }

    sessionStorage.setItem(CLAVE_AUTORIZACION_PERSONAL, autorizacion);
    window.location.assign("solicitudes-personal.html");
  } catch (error) {
    errorLogin.textContent = error instanceof TypeError
      ? "No se pudo conectar con la API. Despliega la versión actualizada del backend e inténtalo nuevamente."
      : error.message || "No se pudo iniciar sesión. Intenta nuevamente.";
    errorLogin.hidden = false;
  } finally {
    botonIngresar.disabled = false;
    botonIngresar.textContent = "Iniciar sesión";
  }
});
