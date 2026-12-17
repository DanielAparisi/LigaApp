/**
 * Valida la contraseña cubriendo todos los casos de uso habituales
 * (vacía, espacios, longitud, minúscula, mayúscula, número, símbolo y coincidencia con email).
 * Devuelve el mensaje de error en español, o null si es válida.
 */
export function getPasswordValidationError(password: string, email?: string): string | null {
  if (!password || !password.trim()) {
    return 'Escribe tu contraseña.';
  }
  if (/\s/.test(password)) {
    return 'La contraseña no puede contener espacios.';
  }
  if (password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (password.length > 72) {
    return 'La contraseña no puede superar los 72 caracteres.';
  }
  if (!/[a-záéíóúüñ]/.test(password)) {
    return 'No has puesto ninguna letra minúscula en la contraseña.';
  }
  if (!/[A-ZÁÉÍÓÚÜÑ]/.test(password)) {
    return 'No has puesto ninguna letra mayúscula en la contraseña.';
  }
  if (!/[0-9]/.test(password)) {
    return 'No has puesto ningún número en la contraseña.';
  }
  if (!/[^a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ\s]/.test(password)) {
    return 'No has puesto ningún carácter especial (por ejemplo: !@#$%._-) en la contraseña.';
  }
  if (email && password.toLowerCase() === email.trim().toLowerCase()) {
    return 'La contraseña no puede ser igual a tu correo electrónico.';
  }
  return null;
}
