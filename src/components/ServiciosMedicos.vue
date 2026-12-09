<template>
  <section class="servicios-medicos">
    <h4>🩺 Servizos médicos</h4>
    <p class="introduccion">Cuidamos de tu salud con profesionales especializados.</p>
    <div class="tarjetas">
      <!-- Una tarjeta por cada especialidad del array. -->
      <article v-for="(servicio, index) in servicios" :key="servicio.nombre" class="tarjeta">
        <img :src="servicio.imagen" :alt="servicio.nombre" class="efecto-pixel" :style="{ animationDelay: `${index * 0.25}s` }" />
        <div class="informacion">
          <h3>{{ servicio.nombre }}</h3>
          <p>{{ servicio.descripcion }}</p>
          <button type="button" @click="mostrarInformacion(servicio)">Más información</button>
        </div>
      </article>
    </div>
  </section>
</template>
<script setup>
import Swal from 'sweetalert2';


import cardiologia from '../assets/servicios/cardiologia.jpeg';
import pediatria from '../assets/servicios/pediatria.jpeg';
import oftalmologia from '../assets/servicios/oftalmologia.jpeg';
import dermatologia from '../assets/servicios/dermatologia.jpeg';
import traumatologia from '../assets/servicios/traumatologia.jpeg';
import neurologia from "../assets/servicios/neurologia.jpeg";

const servicios = [
  {
    nombre: 'Oftalmologia',
    imagen: oftalmologia,
    descripcion: 'Atención médica de la vista, prevención y diagnóstico enfermadades visuales'
  },
  {
    nombre: 'Pediatría',
    imagen: pediatria,
    descripcion: 'Atención especializada para la salud y el desarrollo infantil.'
  },
  {
    nombre: 'Cardiología',
    imagen: cardiologia,
    descripcion: 'Prevención, diagnóstico y tratamiento de enfermedades cardiovasculares.'
  },
  {
    nombre: 'Dermatología',
    imagen: dermatologia,
    descripcion: 'Diagnóstico y tratamiento de enfermedades de la piel.'
  },
  {
    nombre: 'Traumatología',
    imagen: traumatologia,
    descripcion: 'Atención de lesiones y enfermedades del aparato locomotor.'
  },
 {
    nombre: 'Neurología',
    imagen: neurologia,
    descripcion: 'Atención integral de la salud del cerebro.'
  },
];

// Muestra la descripción disponible de la especialidad.
function mostrarInformacion(servicio) {
  Swal.fire({ title: servicio.nombre, text: servicio.descripcion, icon: 'info', confirmButtonColor: '#4f976f' });
}
</script>
<style scoped>
.servicios-medicos { margin: 1rem auto; padding: 1.5rem; width: 100%; box-sizing: border-box; background: white; border-radius: 8px; box-shadow: 0 2px 10px #00000014; }
h4 { margin: 0 0 1rem; padding: .7rem 1rem; background: #89fcbd; color: #174d32; border-radius: 5px; text-align: center; font-size: 1rem; }
.introduccion { text-align: center; margin-bottom: 1.5rem; }
.tarjetas { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; }
.tarjeta { overflow: hidden; border: 1px solid #ddd; border-radius: 8px; background: white; box-shadow: 0 2px 8px #00000014; }
.tarjeta img { width: 100%; height: 190px; object-fit: cover; display: block; }
.informacion { padding: 1rem; text-align: center; }
.informacion h3 { color: #174d32; margin: 0 0 .6rem; font-size: 1.1rem; }
.informacion p { font-size: .9rem; min-height: 3.5em; }
.informacion button { margin-top: 1rem; padding: .55rem 1rem; background: #89fcbd; color: #174d32; border: 1px solid #5fcf91; border-radius: 5px; cursor: pointer; font-weight: 600; }
.informacion button:hover { background: #70e9a9; }
@media (max-width: 900px) { .tarjetas { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) { .tarjetas { grid-template-columns: 1fr; } }


.efecto-pixel {
  animation: pixelEntrada 1.2s ease-out both;
}

@keyframes pixelEntrada {

  0% {
    opacity: 0;
    filter: blur(15px);
    transform: scale(1.1);
  }

  50% {
    opacity: 0.6;
    filter: blur(6px);
  }

  100% {
    opacity: 1;
    filter: blur(0);
    transform: scale(1);
  }

}

</style>