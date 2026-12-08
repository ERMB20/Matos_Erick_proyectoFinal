<?xml version="1.0" encoding="UTF-8"?>
<!-- XSLT: transforma datos.xml en el catálogo visible (tarjetas + tabla accesible) -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/catalogo">
    <div class="catalogo-resultado">

      <p class="catalogo-resumen" role="status">
        <strong><xsl:value-of select="count(producto)"/></strong> productos en
        <strong><xsl:value-of select="@tienda"/></strong> ·
        <strong><xsl:value-of select="count(producto[stock &gt; 0])"/></strong> disponibles
      </p>

      <h3 class="subtitulo-catalogo">Vista en tarjetas</h3>
      <div class="grid-productos">
        <xsl:apply-templates select="producto" mode="tarjeta">
          <xsl:sort select="nombre" data-type="text" order="ascending"/>
        </xsl:apply-templates>
      </div>

      <h3 class="subtitulo-catalogo">Tabla comparativa</h3>
      <div class="tabla-wrapper" tabindex="0" role="region" aria-label="Tabla comparativa de productos, desplazable">
        <table class="tabla-datos">
          <caption>Comparativa de productos del catálogo de <xsl:value-of select="@tienda"/></caption>
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Producto</th>
              <th scope="col">Categoría</th>
              <th scope="col" class="num">Precio</th>
              <th scope="col" class="num">Stock</th>
              <th scope="col" class="num">Calificación</th>
            </tr>
          </thead>
          <tbody>
            <xsl:for-each select="producto">
              <xsl:sort select="@id"/>
              <tr>
                <th scope="row"><xsl:value-of select="@id"/></th>
                <td><xsl:value-of select="nombre"/></td>
                <td><xsl:value-of select="@categoria"/></td>
                <td class="num"><xsl:value-of select="format-number(precio, '#,##0.00')"/>&#160;<xsl:value-of select="precio/@moneda"/></td>
                <td class="num">
                  <xsl:choose>
                    <xsl:when test="stock = 0"><span class="etiqueta agotado">Agotado</span></xsl:when>
                    <xsl:otherwise><xsl:value-of select="stock"/></xsl:otherwise>
                  </xsl:choose>
                </td>
                <td class="num"><xsl:value-of select="calificacion"/> / 5</td>
              </tr>
            </xsl:for-each>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colspan="3">Precio promedio</th>
              <td class="num" colspan="3"><xsl:value-of select="format-number(sum(producto/precio) div count(producto), '#,##0.00')"/>&#160;USD</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  </xsl:template>

  <xsl:template match="producto" mode="tarjeta">
    <article class="tarjeta-producto" data-categoria="{@categoria}">
      <div class="tarjeta-icono" aria-hidden="true"><xsl:value-of select="icono"/></div>
      <span class="etiqueta categoria"><xsl:value-of select="@categoria"/></span>
      <h4><xsl:value-of select="nombre"/></h4>
      <p class="descripcion"><xsl:value-of select="descripcion"/></p>
      <p class="precio"><xsl:value-of select="format-number(precio, '#,##0.00')"/>&#160;<xsl:value-of select="precio/@moneda"/></p>
      <p class="meta">
        <span>★ <xsl:value-of select="calificacion"/></span>
        <xsl:choose>
          <xsl:when test="stock = 0"><span class="etiqueta agotado">Agotado</span></xsl:when>
          <xsl:when test="stock &lt; 10"><span class="etiqueta poco">Quedan <xsl:value-of select="stock"/></span></xsl:when>
          <xsl:otherwise><span class="etiqueta disponible">Disponible</span></xsl:otherwise>
        </xsl:choose>
      </p>
    </article>
  </xsl:template>
</xsl:stylesheet>
