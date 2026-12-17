# SM · Iluminación y Acabados

## 1. Prueba sin cuenta
Extrae el ZIP completo en tu computadora. Abre public/PRUEBA.html en Chrome o Edge. Edita un producto, guarda y pulsa «Probar cambios». Para ver las fichas originales elige Iluminación. Al recargar se descartan los cambios. La prueba es una copia independiente del catálogo de entrega. No envía información a GitHub. Los enlaces de WhatsApp y correo sí apuntan a los contactos reales.

## 2. Instalación del propietario
1. Crea un repositorio privado vacío en GitHub. Con GitHub Desktop, agrega la carpeta descomprimida a un repositorio local, confirma los archivos y publícalos en GitHub como repositorio privado (también puedes clonar un repositorio vacío y copiar los archivos dentro). Verifica que package.json, server.js y public estén en la raíz de main. La rama debe admitir publicaciones directas. Puedes omitir public/PRUEBA.html.
2. En GitHub entra en Settings → Developer settings → Personal access tokens → Fine-grained tokens. Crea un token con vencimiento, limitado a ese repositorio, con Contents en Read and write. Conserva el token solo como secreto en Render. Renueva antes del vencimiento. No lo pegues en el código ni se lo envíes al cliente.
3. En Render crea un Web Service, conecta el repositorio y selecciona main, Node, raíz vacía, Build Command `npm install`, Start Command `npm start` y despliegue automático con cada cambio. Si eliges Free, puede haber espera después de 15 minutos sin visitas. Los límites del plan pueden cambiar.
4. En Environment define las tres variables privadas y despliega.

| Variable | Valor |
|---|---|
| GITHUB_REPO | propietario/repositorio sin https ni .git |
| GITHUB_TOKEN | Token del paso 2 |
| ADMIN_PASSWORD | Clave aleatoria y exclusiva de al menos 16 caracteres. Se recomiendan 24 o más |

5. Entra en la URL HTTPS de Render y luego en /admin. Comprueba el acceso. Cambia algo pequeño, publica y verifica tanto el commit en GitHub como el despliegue en Render antes de entregar el enlace. Para cambiar la clave, actualiza ADMIN_PASSWORD y vuelve a desplegar. No compartas el acceso a Render.
6. Para probar el servidor local con Node 22 o superior, ejecuta npm start desde la raíz y abre http://localhost:3000. El panel queda bloqueado sin las tres variables. Con credenciales reales publicarás en la rama real.

## 3. Guía para el cliente
- Accede a /admin con la contraseña. Es una cuenta compartida de administrador. La sesión dura una hora. Cierra la pestaña para salir.
- Productos permite crear, editar, ocultar o eliminar fichas individuales. El precio es opcional. Los filtros de iluminación se aplican a esa categoría.
- Catálogos permite agregar o sustituir imágenes de páginas completas. Si tienes un PDF, exporta las páginas modificadas a PNG o JPG primero. El texto y los precios impresos en esas páginas deben cambiarse en el documento de origen.
- Categorías permite editar títulos y fotos. Iluminación y Todos los catálogos son secciones fijas. Reasigna el contenido antes de eliminar otra categoría.
- Portadas contiene tres banners. Contacto y textos incluye logo, portada, correo y dos números peruanos con 51 y nueve dígitos sin espacios.
- Guarda cada ficha y luego pulsa Publicar cambios. Ver web muestra la versión ya desplegada. Espera que Render termine y recarga. Si trabajas con muchas fotos, publica en lotes pequeños. El panel convierte a WebP, máximo 2200 px de lado. Los borradores se pierden al recargar.
- La información del catálogo, incluso las fichas ocultas, se descarga en el navegador. Usa solo datos públicos. Ocultar o retirar una ficha no elimina su archivo ni el historial de GitHub.

## 4. Mantenimiento
El sitio no requiere base de datos. El servidor usa la API Git de GitHub para guardar el contenido y las fotos en un commit. No depende del disco temporal de Render. Si falla la publicación revisa el token, permisos, nombre del repositorio y reglas de main. Evita editar desde dos pestañas al mismo tiempo. Para recuperar una publicación anterior, revierte el commit correspondiente desde GitHub Desktop y sincroniza. Las fotos antiguas permanecen en el repositorio. Si el catálogo crece mucho conviene migrar las imágenes a almacenamiento dedicado.

Documentación
- https://render.com/docs/deploy-node-express-app
- https://render.com/docs/free
- https://docs.github.com/en/rest/git
