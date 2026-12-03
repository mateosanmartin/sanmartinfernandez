
<template>
  <div class="vista-acceso">
    <h4>
      {{ modoRegistro
        ? "📝 Rexistro - Sanidad Teis"
        : "🔐 Acceso ao Sistema - Sanidad Teis" }}
    </h4>

    <form @submit.prevent="modoRegistro ? registrar() : handleLogin()">

      <div class="campo">
        <label for="usuario">
          {{ modoRegistro ? "DNI/NIE:" : "Usuario:" }}
        </label>
        <input
          id="usuario"
          v-model.trim="usuario"
          type="text"
          placeholder="Introduce o teu DNI"
          :maxlength="modoRegistro ? 9 : undefined"
          required
        />
      </div>

      <div v-if="modoRegistro" class="campo">
        <label for="email">Correo electrónico:</label>
        <input
          id="email"
          v-model.trim="email"
          type="email"
          placeholder="Introduce o teu correo"
          required
        />
      </div>

      <div class="campo">
        <label for="password">Contrasinal:</label>

        <div class="campo-password">
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Introduce o contrasinal"
            :minlength="modoRegistro ? 6 : undefined"
            required
          />

          <button
            type="button"
            class="btn-ver"
            @click="showPassword = !showPassword"
          >
            {{ showPassword ? "Ocultar" : "Ver" }}
          </button>
        </div>
      </div>

      <div v-if="modoRegistro" class="campo">
        <label for="repetirPassword">Repetir contrasinal:</label>

        <div class="campo-password">
          <input
            id="repetirPassword"
            v-model="repetirPassword"
            :type="showRepetir ? 'text' : 'password'"
            placeholder="Repite o contrasinal"
            minlength="6"
            required
          />

          <button
            type="button"
            class="btn-ver"
            @click="showRepetir = !showRepetir"
          >
            {{ showRepetir ? "Ocultar" : "Ver" }}
          </button>
        </div>

        <p
          v-if="repetirPassword && password !== repetirPassword"
          class="mensaje-error"
        >
          Os contrasinais non coinciden.
        </p>
      </div>

      <p
        v-if="mensaje"
        :class="error ? 'mensaje-error' : 'mensaje-exito'"
      >
        {{ mensaje }}
      </p>

      <div class="botones-formulario">
        <button
          type="submit"
          class="btn-guardar"
          :disabled="!formularioValido"
        >
          {{ modoRegistro ? "Rexistrarse" : "Acceder" }}
        </button>
      </div>

      <div v-if="!modoRegistro" class="enlaces-acceso">
        <p>
          Esqueciches o contrasinal?
          <button
            type="button"
            class="btn-enlace"
            @click="recuperarPassword"
          >
            Recuperar contrasinal
          </button>
        </p>
      </div>

      <hr />

      <div class="enlaces-acceso">
        <p>
          {{ modoRegistro ? "Xa tes unha conta?" : "Non tes unha conta?" }}

          <button
            type="button"
            class="btn-enlace"
            @click="cambiarModo"
          >
            {{ modoRegistro ? "Iniciar sesión" : "Rexístrate" }}
          </button>
        </p>
      </div>

    </form>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

// Datos do formulario.
const usuario = ref("");
const email = ref("");
const password = ref("");
const repetirPassword = ref("");

// Control da visibilidade dos contrasinais.
const showPassword = ref(false);
const showRepetir = ref(false);

// false: formulario de acceso.
// true: formulario de rexistro.
const modoRegistro = ref(false);

// Mensaxes de validación.
const mensaje = ref("");
const error = ref(false);

// Comproba se o DNI ou NIE é válido.
const dniValido = computed(() => {
  const valor = usuario.value.trim().toUpperCase();
  const letras = "TRWAGMYFPDXBNJZSQVHLCKE";

  const dniRegex = /^[0-9]{8}[A-Z]$/;
  const nieRegex = /^[XYZ][0-9]{7}[A-Z]$/;

  if (dniRegex.test(valor)) {
    const numero = parseInt(valor.slice(0, 8), 10);
    const letra = valor.charAt(8);

    return letra === letras[numero % 23];
  }

  if (nieRegex.test(valor)) {
    const nie = valor
      .replace("X", "0")
      .replace("Y", "1")
      .replace("Z", "2");

    const numero = parseInt(nie.slice(0, 8), 10);
    const letra = valor.charAt(8);

    return letra === letras[numero % 23];
  }

  return false;
});

// Comproba o formato do correo electrónico.
const emailValido = computed(() => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email.value);
});

// Controla se o botón do formulario está habilitado.
const formularioValido = computed(() => {
  if (modoRegistro.value) {
    return (
      dniValido.value &&
      emailValido.value &&
      password.value.length >= 6 &&
      password.value === repetirPassword.value
    );
  }

  return (
    usuario.value.trim() !== "" &&
    password.value.trim() !== ""
  );
});

// Función de acceso orixinal.
function handleLogin() {
  console.log("Iniciando sesión co usuario:", usuario.value);
}

// Valida os datos do rexistro.
function registrar() {
  mensaje.value = "";
  error.value = false;

  if (!dniValido.value) {
    mensaje.value = "O DNI ou NIE non é válido.";
    error.value = true;
    return;
  }

  if (!emailValido.value) {
    mensaje.value = "O correo electrónico non é válido.";
    error.value = true;
    return;
  }

  if (password.value.length < 6) {
    mensaje.value = "O contrasinal debe ter polo menos 6 caracteres.";
    error.value = true;
    return;
  }

  if (password.value !== repetirPassword.value) {
    mensaje.value = "Os contrasinais non coinciden.";
    error.value = true;
    return;
  }

  mensaje.value = "Datos validados correctamente.";
}

// Alterna entre acceso e rexistro.
function cambiarModo() {
  modoRegistro.value = !modoRegistro.value;
  limpiarFormulario();
}

// Limpa os campos e reinicia o estado do formulario.
function limpiarFormulario() {
  usuario.value = "";
  email.value = "";
  password.value = "";
  repetirPassword.value = "";

  showPassword.value = false;
  showRepetir.value = false;

  mensaje.value = "";
  error.value = false;
}

// Recuperación de contrasinal pendente de implementar.
function recuperarPassword() {
  mensaje.value = "Funcionalidade pendente de implementar.";
  error.value = false;
}
</script>

<style scoped>
.vista-acceso {
  width: 100%;
  max-width: 450px;
  margin: 2.5rem auto;
  padding: 1.5rem;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

h4 {
  margin: 0 0 1.5rem;
  padding: 0.7rem 1rem;
  background-color: #89fcbd;
  color: #174d32;
  border-radius: 5px;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
}

form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.campo label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #333;
}

.campo input {
  width: 100%;
  height: 38px;
  padding: 0.5rem;
  border: 1px solid #aaa;
  border-radius: 5px;
  box-sizing: border-box;
  font-size: 0.85rem;
  background-color: white;
}

.campo-password {
  position: relative;
  display: flex;
  align-items: center;
}

.campo-password input {
  padding-right: 4.5rem;
}

.btn-ver {
  position: absolute;
  right: 6px;
  padding: 0.25rem 0.6rem;
  border: 1px solid #ccc;
  border-radius: 5px;
  background: #f3f3f3;
  font-size: 0.75rem;
  cursor: pointer;
}

.btn-ver:hover {
  background: #e2e2e2;
}

.botones-formulario {
  display: flex;
  justify-content: center;
  margin-top: 0.5rem;
}

.btn-guardar {
  min-width: 130px;
  padding: 0.55rem 1.8rem;
  background-color: #89fcbd;
  color: #174d32;
  border: 1px solid #5fcf91;
  border-radius: 5px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-guardar:hover:not(:disabled) {
  background-color: #70e9a9;
}

.btn-guardar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.enlaces-acceso {
  text-align: center;
  font-size: 0.85rem;
  color: #333;
}

.enlaces-acceso p {
  margin: 0;
}

.btn-enlace {
  background: none;
  border: none;
  padding: 0;
  color: #4f976f;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-enlace:hover {
  text-decoration: underline;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ddd;
  margin: 0;
}

.mensaje-error {
  color: #dc2626;
  font-size: 0.8rem;
  text-align: center;
  margin: 0;
}

.mensaje-exito {
  color: #4f976f;
  font-size: 0.8rem;
  text-align: center;
  margin: 0;
}
</style>
