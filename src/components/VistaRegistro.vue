```vue
<template>
  <div class="min-h-[80vh] flex items-center justify-center px-4 py-8">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 md:p-8">
      <!-- Título -->
      <h2 class="text-2xl font-bold text-center text-[#1ca285] mb-2">
        Crear cuenta
      </h2>

      <p class="text-sm text-gray-500 text-center mb-6">
        Introduce tus datos para registrarte
      </p>

      <!-- Formulario -->
      <form @submit.prevent="registrar">
        <!-- DNI -->
        <div class="mb-4">
          <input
            v-model.trim="dni"
            type="text"
            placeholder="Introduzca su DNI"
            :maxlength="errorDni ? 35 : 9"
            @blur="validarDniNie"
            @focus="
              if (errorDni) {
                dni = '';
                errorDni = false;
              }
            "
            required
            class="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 text-center uppercase transition-colors"
            :class="
              errorDni
                ? 'border-red-400 text-red-500 focus:ring-red-400'
                : 'border-gray-300 focus:ring-[#1ca285] focus:border-transparent'
            "
          />
        </div>

        <!-- Contraseña -->
        <div class="mb-4">
          <div class="relative">
            <input
              v-model="password"
              :type="mostrarPassword ? 'text' : 'password'"
              placeholder="Introduzca su contraseña"
              required
              minlength="6"
              class="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1ca285] focus:border-transparent"
            />

            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              @click="mostrarPassword = !mostrarPassword"
            >
              {{ mostrarPassword ? "🙈" : "👁️" }}
            </button>
          </div>
        </div>

        <!-- Repetir contraseña -->
        <div class="mb-5">
          <div class="relative">
            <input
              v-model="repetirPassword"
              :type="mostrarRepetir ? 'text' : 'password'"
              placeholder="Repita su contraseña"
              required
              minlength="6"
              class="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1ca285] focus:border-transparent"
            />

            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              @click="mostrarRepetir = !mostrarRepetir"
            >
              {{ mostrarRepetir ? "🙈" : "👁️" }}
            </button>
          </div>

          <p
            v-if="repetirPassword && password !== repetirPassword"
            class="text-red-500 text-xs mt-2"
          >
            Las contraseñas no coinciden.
          </p>
        </div>

        <!-- Mensaje -->
        <p
          v-if="mensaje"
          class="text-center text-sm mb-4"
          :class="error ? 'text-red-500' : 'text-green-600'"
        >
          {{ mensaje }}
        </p>

        <!-- Botón -->
        <button
          type="submit"
          :disabled="!dniValido || password !== repetirPassword || !password"
          class="w-30 py-3 rounded-xl font-semibold text-white bg-[#1ca285] hover:bg-[#168c72] transition-colors cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          Registrarse
        </button>
      </form>

      <!-- Enlace a acceso -->
      <p class="text-center text-sm text-gray-600 mt-6">
        ¿Ya tienes cuenta?
        <RouterLink
          to="/vista-acceso"
          class="text-[#1ca285] font-semibold hover:underline"
        >
          Inicia sesión
        </RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { loginUsuario } from "../api/auth";
import { useauthStore } from "../store/authStore";

const router = useRouter();
const authStore = useauthStore();

const usuario = ref("");
const password = ref("");
const showPassword = ref(false);
const cargando = ref(false);
const mensaje = ref("");
const error = ref(false);

async function handleLogin() {
  mensaje.value = "";
  error.value = false;

  const usuarioLimpio = usuario.value.trim();
  if (!usuarioLimpio.trim() || !password.value.trim()) {
    error.value = true;
    mensaje.value = "Debes indicar usuario (DNI ou correo) e contrasinal.";
    return;
  }

  cargando.value = true;
  try {
    const data = await loginUsuario({
      usuario: usuarioLimpio,
      password: password.value,
    });

    if (!data?.token) {
      throw new Error("Non se recibiu un token de autenticación válido.");
    }

    authStore.setAuthData({
      dniusu: data.dniusu,
      mailusu: data.mailusu,
      rol: data.rol,
      token: data.token,
    });

    password.value = "";
    await router.push("/");
  } catch (err) {
    error.value = true;
    mensaje.value =
      err.response?.data?.message ||
      err.response?.data?.mensaje ||
      err.response?.data?.error ||
      err.message ||
      "Error ao iniciar sesión.";
  } finally {
    cargando.value = false;
  }
}
</script>
