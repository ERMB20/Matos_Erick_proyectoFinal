/* TechNova Barahona — JavaScript principal
   1. Menú móvil
   2. Catálogo dinámico (XML + XSLT con XSLTProcessor)
   3. Filtros del catálogo
   4. Validación del formulario de contacto */

(function () {
  "use strict";

  /* 1. Menú móvil ------------------------------------------------ */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu-principal");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var abierto = nav.classList.toggle("abierto");
      toggle.setAttribute("aria-expanded", String(abierto));
    });
  }

  /* 2. Catálogo dinámico ---------------------------------------- */
  var destino = document.getElementById("catalogo-dinamico");
  if (destino) {
    /* catalog.html ya trae la salida del XSLT pre-renderizada (funciona en cualquier
       navegador). Si el navegador soporta XSLTProcessor, se vuelve a generar en vivo
       desde datos.xml + datos.xsl para reflejar siempre los datos más recientes. */
    if (typeof XSLTProcessor === "undefined") {
      crearFiltros(destino);
    } else {
      cargarCatalogo(destino);
    }
  }

  function cargar(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) { throw new Error("No se pudo cargar " + url + " (" + r.status + ")"); }
      return r.text();
    });
  }

  function cargarCatalogo(contenedor) {
    Promise.all([cargar("datos.xml"), cargar("datos.xsl")])
      .then(function (textos) {
        var parser = new DOMParser();
        var xml = parser.parseFromString(textos[0], "application/xml");
        var xsl = parser.parseFromString(textos[1], "application/xml");

        if (xml.getElementsByTagName("parsererror").length ||
            xsl.getElementsByTagName("parsererror").length) {
          throw new Error("El XML o el XSLT no están bien formados.");
        }

        var proc = new XSLTProcessor();
        proc.importStylesheet(xsl);
        var fragmento = proc.transformToFragment(xml, document);

        contenedor.innerHTML = "";
        contenedor.appendChild(fragmento);
        contenedor.setAttribute("aria-busy", "false");
        crearFiltros(contenedor);
      })
      .catch(function (err) {
        contenedor.setAttribute("aria-busy", "false");
        if (contenedor.querySelector(".tarjeta-producto")) {
          crearFiltros(contenedor); /* se conserva la versión pre-renderizada */
          return;
        }
        contenedor.innerHTML =
          '<div class="estado-error" role="alert"><strong>No se pudo cargar el catálogo.</strong><br>' +
          err.message +
          "<br>Si abres el archivo con doble clic, usa un servidor local (por ejemplo: <code>python -m http.server</code>) " +
          "o visita el sitio publicado en GitHub Pages.</div>";
      });
  }

  /* 3. Filtros por categoría ------------------------------------ */
  function crearFiltros(contenedor) {
    var tarjetas = contenedor.querySelectorAll(".tarjeta-producto");
    var zonaFiltros = document.getElementById("filtros");
    if (!zonaFiltros || !tarjetas.length) { return; }

    var categorias = [];
    tarjetas.forEach(function (t) {
      var c = t.getAttribute("data-categoria");
      if (categorias.indexOf(c) === -1) { categorias.push(c); }
    });
    categorias.sort();

    zonaFiltros.innerHTML = "";
    ["Todos"].concat(categorias).forEach(function (cat, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "filtro-btn";
      b.textContent = cat;
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        zonaFiltros.querySelectorAll(".filtro-btn").forEach(function (x) {
          x.setAttribute("aria-pressed", "false");
        });
        b.setAttribute("aria-pressed", "true");
        tarjetas.forEach(function (t) {
          var visible = cat === "Todos" || t.getAttribute("data-categoria") === cat;
          t.classList.toggle("oculto", !visible);
        });
      });
      zonaFiltros.appendChild(b);
    });
  }

  /* 4. Validación del formulario -------------------------------- */
  var form = document.getElementById("form-contacto");
  if (form) {
    form.setAttribute("novalidate", "novalidate");

    var mensajes = {
      nombre: {
        valueMissing: "Escribe tu nombre completo.",
        tooShort: "El nombre debe tener al menos 3 caracteres.",
        patternMismatch: "El nombre solo puede contener letras y espacios."
      },
      correo: {
        valueMissing: "Escribe tu correo electrónico.",
        typeMismatch: "Ingresa un correo válido, por ejemplo nombre@dominio.com."
      },
      telefono: {
        patternMismatch: "Usa el formato 809-555-1234 (10 dígitos)."
      },
      asunto: {
        valueMissing: "Selecciona un asunto."
      },
      mensaje: {
        valueMissing: "Escribe tu mensaje.",
        tooShort: "El mensaje debe tener al menos 20 caracteres.",
        tooLong: "El mensaje no puede superar los 500 caracteres."
      },
      acepto: {
        valueMissing: "Debes aceptar el tratamiento de datos para continuar."
      }
    };

    function validarCampo(campo) {
      var contenedor = campo.closest(".campo");
      var zonaError = document.getElementById(campo.id + "-error");
      var texto = "";

      campo.setCustomValidity("");

      /* Regla extra por JavaScript: mensaje sin solo espacios */
      if (campo.id === "mensaje" && campo.value.trim().length > 0 && campo.value.trim().length < 20) {
        campo.setCustomValidity("corto");
      }
      if (campo.id === "nombre" && campo.value.trim().length > 0 && campo.value.trim().length < 3) {
        campo.setCustomValidity("corto");
      }

      if (!campo.checkValidity()) {
        var v = campo.validity;
        var tabla = mensajes[campo.id] || {};
        if (v.valueMissing) { texto = tabla.valueMissing; }
        else if (v.typeMismatch) { texto = tabla.typeMismatch; }
        else if (v.patternMismatch) { texto = tabla.patternMismatch; }
        else if (v.tooLong) { texto = tabla.tooLong; }
        else if (v.customError || v.tooShort) { texto = tabla.tooShort; }
        else { texto = campo.validationMessage; }
      }

      if (zonaError) { zonaError.textContent = texto || ""; }
      if (contenedor) {
        contenedor.classList.toggle("invalido", !!texto);
        contenedor.classList.toggle("valido", !texto && campo.value !== "");
      }
      campo.setAttribute("aria-invalid", texto ? "true" : "false");
      return !texto;
    }

    var campos = form.querySelectorAll("input, select, textarea");
    campos.forEach(function (campo) {
      campo.addEventListener("blur", function () { validarCampo(campo); });
      campo.addEventListener("input", function () {
        if (campo.closest(".campo").classList.contains("invalido")) { validarCampo(campo); }
        if (campo.id === "mensaje") { actualizarContador(); }
      });
    });

    var areaMensaje = document.getElementById("mensaje");
    var contador = document.getElementById("contador");
    function actualizarContador() {
      if (contador && areaMensaje) {
        contador.textContent = areaMensaje.value.length + " / 500 caracteres";
      }
    }
    actualizarContador();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var resultado = document.getElementById("resultado-form");
      var primero = null;
      var todoOk = true;

      campos.forEach(function (campo) {
        if (!validarCampo(campo)) {
          todoOk = false;
          if (!primero) { primero = campo; }
        }
      });

      resultado.className = "resultado-form visible";
      if (todoOk) {
        resultado.classList.add("ok");
        resultado.textContent = "¡Gracias, " + form.nombre.value.trim() +
          "! Tu mensaje fue validado correctamente. (Demostración académica: no se envía a ningún servidor).";
        form.reset();
        campos.forEach(function (c) {
          c.closest(".campo").classList.remove("valido", "invalido");
          c.removeAttribute("aria-invalid");
        });
        actualizarContador();
      } else {
        resultado.classList.add("fallo");
        resultado.textContent = "Revisa los campos marcados en rojo antes de enviar.";
        if (primero) { primero.focus(); }
      }
    });
  }
})();
