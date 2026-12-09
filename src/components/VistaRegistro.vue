<template>
  <div class="vista-acceso">
    <h4>Rexistro - Sanidad Teis</h4>
    <form @submit.prevent="registrar">
    <div class="campo"><label for="usuario">DNI/NIE:</label>
      <input id="usuario" v-model.trim="usuario" type="text" required maxlength="9" @blur="validarDni" :class="{ 'is-invalid': !dniValido }" />
    </div>
<p v-if="!dniValido" class="mensaje-error">DNI ou NIE inválido.</p>
    <div class="campo"><label for="email">Correo electrónico:</label>
      <input id="email" v-model.trim="email" type="email" required  />
    </div>
    <div class="campo"><label for="password">Contrasinal:</label>
      <div class="campo-password"><input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" required />
        <button type="button" class="btn-ver" @click="showPassword = !showPassword">{{ showPassword ? "Ocultar" : "Ver" }}</button>
      </div>
    </div>
    <div class="campo"><label for="repetir">Repetir contrasinal:</label>
      <div class="campo-password"><input id="repetir" v-model="repetirPassword" :type="showRepetir ? 'text' : 'password'" required />
        <button type="button" class="btn-ver" @click="showRepetir = !showRepetir">{{ showRepetir ? "Ocultar" : "Ver" }}</button>
      </div>
    </div>
<div class="botones-formulario"><button class="btn-guardar" type="submit" :disabled="cargando">Rexistrarse</button></div>
<hr /><div class="enlaces-acceso"><RouterLink class="btn-enlace" to="/vista-acceso">Iniciar sesión</RouterLink></div>
</form>
</div>
</template>
<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { alertaExito, alertaError } from "../utils/alertas.js";
const router = useRouter();
const password = ref("");
const showPassword = ref(false);
const cargando = ref(false);
const usuario = ref("");
import { registrarUsuario } from "../api/auth.js";
const email = ref("");
const repetirPassword = ref("");
const showRepetir = ref(false);
const dniValido = ref(true);
const validarDniNie = (valor) => {
  const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
  const dniRegex = /^[0-9]{8}[A-Z]$/;
  const nieRegex = /^[XYZ][0-9]{7}[A-Z]$/;

  valor = valor.toUpperCase();

  if (dniRegex.test(valor)) {
    const numero = parseInt(valor.slice(0, 8), 10);
    const letra = valor.charAt(8);
    return letra === letras[numero % 23]; //sale con true si es válido
  } else if (nieRegex.test(valor)) {
    const nie = valor.replace("X", "0").replace("Y", "1").replace("Z", "2");
    const numero = parseInt(nie.slice(0, 8), 10);
    const letra = valor.charAt(8);
    return letra === letras[numero % 23]; //sale con true si es válido
  }
  return false;
};
function validarDni() {
  usuario.value = usuario.value.trim().toUpperCase();
  dniValido.value = validarDniNie(usuario.value);
}
async function registrar() {
  validarDni();
  if (!dniValido.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) || password.value.length < 6 || password.value !== repetirPassword.value) {
    await alertaError("Comproba o DNI, correo e os contrasinais (mínimo 6 caracteres e iguais).");
    return;
  }
  cargando.value = true;
  try {
    await registrarUsuario(usuario.value, email.value, password.value, repetirPassword.value);
    await alertaExito("Usuario rexistrado correctamente.");
    await router.push("/vista-acceso");
  } catch (error) {
    await alertaError(error.response?.data?.message || "Error ao rexistrar o usuario.");
  } finally { cargando.value = false; }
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

.is-invalid { border-color: #f28b82 !important; background-color: #ffe6e6 !important; }
</style>