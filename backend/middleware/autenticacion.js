import jwt from "jsonwebtoken";

// Debe coincidir con la clave usada para firmar los tokens durante el login.
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET no está definida en el archivo .env");
}

// Comprueba la identidad de la petición: valida el JWT y guarda sus datos
// verificados en req.usuario para que las rutas posteriores puedan usarlos.
export function autenticar(req, res, next) {
  const authorization = req.headers.authorization;
  const [scheme, token] = authorization?.split(" ") ?? [];

  // El cliente debe enviar: Authorization: Bearer <token>.
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ mensaje: "Autenticación requerida" });
  }

  try {
    // verify comprueba la firma y la caducidad; no se confía en datos enviados
    // directamente en el cuerpo o en otros encabezados de la petición.
    req.usuario = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ mensaje: "Token no válido o expirado" });
  }
}

// Comprueba permisos una vez autenticado el usuario.
// Cada ruta indica explícitamente qué roles pueden continuar.
export function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario?.rol)) {
      return res.status(403).json({ mensaje: "No tienes permiso para esta acción" });
    }

    return next();
  };
}
