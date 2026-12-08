# TechNova Barahona — Proyecto final, Diseño de Páginas y Aplicaciones Web I
Autor: Erick Rowdy Matos Bello (2023-1318) · UCATEBA

Sitio web de una tienda ficticia de tecnología, desarrollado como proyecto final de la asignatura Diseño de Páginas y Aplicaciones Web I, en la Escuela de Informática y Sistemas de UCATEBA.

Archivos: index.html, about.html, catalog.html, contact.html, css/estilos.css, js/principal.js,
datos.xml, datos.dtd, datos.xsd, datos.xsl.

## Cómo funciona el catálogo

Los productos se guardan en el archivo datos.xml. Su estructura se valida con un DTD (datos.dtd) y con un esquema XSD (datos.xsd). La hoja de estilos datos.xsl, escrita en XSLT, transforma esos datos en las tarjetas de producto y en la tabla comparativa que se ven en catalog.html.

## Tecnologías

HTML5 semántico, CSS externo con variables, Flexbox, Grid y diseño responsive, JavaScript para la validación del formulario y los filtros, y XML con XSLT para el catálogo.

## Sitio publicado

Enlace de GitHub Pages: https://ermb20.github.io/Matos_Erick_proyectoFinal/

Probar en local: `python -m http.server 8000` y abrir http://localhost:8000
Validar: `xmllint --noout --valid datos.xml` y `xmllint --noout --schema datos.xsd datos.xml`
