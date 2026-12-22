# Páginas retiradas al pasar la Lista a página de inicio

Movidas aquí el 22 de diciembre de 2026. Están fuera de `public/`, así que ya no
se publican. No se ha cambiado su contenido.

| Archivo | Dirección que tenía |
| --- | --- |
| `portada-index.html` | `/` (portada con las cuatro escenas animadas) |
| `index-home-backup-2026-08-30.html` | `/index-home-backup-2026-08-30.html` |
| `modelos/index-tarjes.html` | `/modelos/index-tarjes.html` |
| `modelos/index-biblioteca-backup-2026-09-05.html` | `/modelos/index-biblioteca-backup-2026-09-05.html` |
| `modelosnou/` | `/modelosnou/` |

Por qué: eran copias de la Biblioteca abiertas a los buscadores, sin `canonical`
ni `noindex`, y competían con las páginas buenas. Sus direcciones redirigen ahora
a `/modelos/` (ver `vercel.json`).

Para restaurar una, moverla a su ruta en `public/` y quitar su redirección de
`vercel.json`. Los recursos de la portada siguen en `public/assets/atlas-home/`.
