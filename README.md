# modelos-app

- [Aplicaciones del atlas de Tu Mentor](APLICACIONES.md): función, estética, estado y conexiones entre las distintas experiencias del repositorio.

## Datos estáticos del Atlas

`npm run build` genera primero las fichas, imágenes, catálogos y traducciones
en `public/atlas/generated-data/`. El navegador usa el manifiesto de ese build
para pedir archivos estáticos con hash de contenido y caché inmutable. La API
queda como alternativa para rutas que no están incluidas en el manifiesto.
La red de afinidades y los filtros usan un índice de puntuaciones; las fichas
completas se descargan únicamente al abrirlas.

En Vercel se usan `GITHUB_OWNER`, `GITHUB_REPO` y `GITHUB_TOKEN` de servidor.
El generador fija los archivos al mismo commit y nunca incluye credenciales en
la salida. Para generar desde el repositorio local en PowerShell:

```powershell
$env:MODEL_PAGES_DATA_ROOT = 'A:\MODELOS GIT\tmps-data'
npm.cmd run build
npm.cmd run dev:atlas
```

`PUBLIC_LIBRARY_ACCESS=0` excluye fichas completas, traducciones privadas, tags
y perfiles del grafo del contenido estático y activa el modo privado en el
navegador. Al cambiar este modo hay que volver a desplegar; los archivos de un
despliegue abierto anterior ya fueron públicos. Las respuestas autenticadas
de `/api/data` usan `private, no-store`.

Los datos publicados son una instantánea: los cambios de `tmps-data` requieren
un nuevo build de `modelos-app`. La carpeta generada no se versiona. El build
falla si no dispone del repositorio local o de las credenciales de GitHub,
para evitar publicar una aplicación sin sus datos.
