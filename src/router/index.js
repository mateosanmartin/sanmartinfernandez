import { createRouter, createWebHistory } from "vue-router";

import IniCio from "../components/IniCio.vue";
import XestionPacientes from "../components/XestionPacientes.vue";
import SobreNos from "../components/SobreNos.vue";
import NotFound from "../components/NotFound.vue";
import AvisoLegal from "../components/AvisoLegal.vue";
import PoliticaPrivacidad from "../components/PoliticaPrivacidad.vue";
import XestionDoctores from "../components/XestionDoctores.vue";
import XestionCitas from "../components/XestionCitas.vue";
import VistaAcceso from "../components/VistaAcceso.vue";
import VistaRegistro from "../components/VistaRegistro.vue";

import ServiciosMedicos from "../components/ServiciosMedicos.vue";

import { useauthStore } from "../store/authStore.js";

const routes = [
  { path: "/servicios-medicos", name: "ServiciosMedicos", component: ServiciosMedicos },
  { path: "/", name: "IniCio", component: IniCio },
  {
    path: "/xestion-pacientes",
    name: "XestionPacientes",
    component: XestionPacientes,
  },
  { path: "/sobrenos", name: "SobreNos", component: SobreNos },
  { path: "/avisolegal", name: "AvisoLegal", component: AvisoLegal },
  { path: "/:pathMatch(.*)*", name: "NotFound", component: NotFound },
  {
    path: "/politicaprivacidad",
    name: "PoliticaPrivacidad",
    component: PoliticaPrivacidad,
  },
  {
    path: "/xestion-doctores",
    name: "XestionDoctores",
    component: XestionDoctores,
    meta: { roles: ["admin", "doctor"] },
  },
  {
    path: "/xestion-citas",
    name: "XestionCitas",
    component: XestionCitas,
  },
  {
    path: "/vista-acceso",
    name: "VistaAcceso",
    component: VistaAcceso,
  },
  { path: "/vista-registro", name: "VistaRegistro", component: VistaRegistro },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  if (!to.meta.roles) return true;
  const authStore = useauthStore();
  authStore.comprobarSesion();
  if (!authStore.estaAutenticado) return { name: "VistaAcceso" };
  if (!to.meta.roles.includes(authStore.rol)) return { name: "IniCio" };
  return true;
});

export default router;