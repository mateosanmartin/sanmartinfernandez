import express from "express";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import Usuario from "../modelos/Usuario.js"

import Doctor from "../modelos/Doctor.js";
import Paciente from "../modelos/Paciente.js";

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

const router = express.Router()

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no está definida en el archivo .env");
    
}

router.post("/registro", async (req, res) => {
    const dniusu = String(req.body.dniusu || "").trim().toUpperCase();
    const mailusu = String(req.body.mailusu || "").trim().toLowerCase();
    const { passusu, repetirPassword } = req.body;
    if (!validarDniNie(dniusu) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mailusu) ||
        typeof passusu !== "string" || passusu.length < 6 || passusu !== repetirPassword) {
        return res.status(400).json({message: "Datos de registro no válidos"});
    }
    try {
        const existeUser = await Usuario.findOne({ $or: [{dniusu}, {mailusu}] });
        if (existeUser) return res.status(409).json({message: "El DNI o correo ya está registrado"});
        const doctor = await Doctor.findOne({maildoc: mailusu}).collation({locale: "es", strength: 2});
        const paciente = await Paciente.findOne({dnipac: dniusu});
        const rol = doctor ? "doctor" : "paciente";
        const haseadaPassword = await bcrypt.hash(passusu, 10);
        await Usuario.create({dniusu, mailusu, passusu: haseadaPassword, rol});
        return res.status(201).json({message: "Usuario registrado correctamente"});
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({message: "El DNI o correo ya está registrado"});
        return res.status(500).json({message: "Error al registrar el usuario"});
    }
});

// INICIO DE SESIÓN

// Definimos una ruta POST para permitir que los usuarios inicien sesión.
// Se puede acceder utilizando el DNI o el correo electrónico.
router.post("/login", async (req, res) => {

  // Obtenemos el identificador del usuario. Se aceptan dos posibles nombres de campo:
  // dniusu, mailusu  Si no se recibe ninguno, se utiliza una cadena vacía.
  const identificador = (
  req.body.usuario ||
  req.body.dniusu ||
  req.body.mailusu ||
  ""
).trim();


  // Obtenemos la contraseña. // Se aceptan los campos passusu o password.
  const passusu = req.body.passusu || req.body.password || "";

  // Comprobamos que se hayan introducido tanto el identificador como la contraseña.
  if (!identificador || !passusu) {
    return res.status(400).json({
      message: "Debe indicar usuario (DNI o correo) y contraseña",
    });
  }

  try {

    // Buscamos al usuario en la base de datos. Comparamos el identificador con el DNI en mayúsculas
    // o con el correo electrónico en minúsculas El operador $or permite comprobar ambas posibilidades.
    const usuario = await Usuario.findOne({
      $or: [
        { dniusu: identificador.toUpperCase() },
        { mailusu: identificador.toLowerCase() },
      ],
    });

    // Si no encontramos ningún usuario con ese DNI o correo, error 401 (no autorizado).
    if (!usuario) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    // Comparamos la contraseña introducida con el hash  almacenado en la base de datos mediante bcrypt.
    // bcrypt.compare comprueba si ambas contraseñas coinciden sin necesidad de descifrar el hash.
    const passwordValida = await bcrypt.compare(
      passusu,
      usuario.passusu
    );

    // Si la contraseña no es correcta, rechazamos el acceso.
    if (!passwordValida) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    // Si las credenciales son correctas, generamos un token JWT.
    // Este token contiene información del usuario:
    // - id: identificador del usuario en MongoDB.
    // - dniusu: DNI del usuario.
    // - mailusu: correo electrónico.
    // - rol: tipo de usuario (doctor o paciente).
    //
    // El token se firma utilizando la clave secreta JWT_SECRET
    // y tendrá una duración de 8 horas.
    let rol = "paciente";
    if (usuario.rol === "admin") rol = "admin";
    else if (identificador.includes("@")) {
      if (await Doctor.findOne({maildoc: identificador.toLowerCase()}).collation({locale: "es", strength: 2})) rol = "doctor";
    } else if (await Paciente.findOne({dnipac: identificador.toUpperCase()})) rol = "paciente";

    const token = jwt.sign(
      {
        id: usuario._id,
        dniusu: usuario.dniusu,
        mailusu: usuario.mailusu,
        rol,
      },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Si el inicio de sesión es correcto, devolvemos:
    // - Un mensaje de confirmación.
    // - El token JWT generado.
    // - El DNI del usuario.
    // - El correo electrónico.
    // - El rol asignado.
    //
    // El cliente podrá utilizar el token para identificarse
    // en futuras peticiones a rutas protegidas.
    return res.json({
      message: "Inicio de sesión correcto",
      token,
      dniusu: usuario.dniusu,
      mailusu: usuario.mailusu,
      rol,
    });

  } catch (error) {

    // Capturamos cualquier error producido durante el inicio de sesión
    // y lo mostramos en la consola del servidor.
    console.error("Error al iniciar sesión:", error);

    // Devolvemos un error 500 si se produce un fallo interno.
    return res.status(500).json({
      message: "Error al iniciar sesión"
    });
  }
});

export default router