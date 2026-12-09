<template>
  <div class="vista-acceso">
    <h4>Acceso ao Sistema - Sanidad Teis</h4>
    <form @submit.prevent="handleLogin">
    <div class="campo"><label for="usuario">DNI/NIE ou correo:</label>
      <input id="usuario" v-model.trim="usuario" type="text" required  />
    </div>
    <div class="campo"><label for="password">Contrasinal:</label>
      <div class="campo-password"><input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" required />
        <button type="button" class="btn-ver" @click="showPassword = !showPassword">{{ showPassword ? "Ocultar" : "Ver" }}</button>
      </div>
    </div>
<div class="botones-formulario"><button class="btn-guardar" type="submit" :disabled="cargando">Acceder</button></div>
<p class="enlaces-acceso">Esqueciches o contrasinal?</p>
<hr /><div class="enlaces-acceso"><RouterLink class="btn-enlace" to="/vista-registro">Rexístrate</RouterLink></div>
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
import { loginUsuario } from "../api/auth.js";
import { useauthStore } from "../store/authStore.js";
const authStore = useauthStore();
async function handleLogin() {
  cargando.value = true;
  try {
    const data = await loginUsuario({usuario: usuario.value, password: password.value});
    authStore.setAuthData(data);
    await alertaExito("Sesión iniciada correctamente.");
    await router.push("/");
  } catch (error) {
    await alertaError(error.response?.data?.message || "Error ao iniciar sesión.");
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