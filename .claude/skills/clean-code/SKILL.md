---
name: clean-code
description: Principios de Clean Code para este proyecto. Usar al escribir, revisar o refactorizar código.
---

# Clean Code

- Nombres que dicen la intención; booleanos con `is`, `has`, `can`.
- Funciones cortas con una sola responsabilidad. Retornos tempranos en vez de anidar.
- Sin duplicación real, pero sin abstraer antes de tener el caso repetido.
- Sin números ni textos mágicos: constantes con nombre.
- Tipos estrictos; sin `any` ni `@ts-ignore` sin motivo escrito.
- No tragues errores. Mensaje claro al usuario, detalle en el log.
- Nunca registres contraseñas, tokens ni datos personales.
- Comentarios para el porqué; borra código muerto y comentado.
- Al refactorizar no cambies comportamiento; cambios pequeños y verificables.
- Respeta el estilo existente y los enunciados de ejercicios salvo que se pida quitarlos.
