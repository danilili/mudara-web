// Rellena los datos de config.js, abre el menú móvil y envía el formulario.
(function () {
  "use strict";

  var cfg = window.MUDARA_CONFIG || {};
  var revision = cfg.modoRevision === true;

  function vacio(v) {
    return v === null || v === undefined || v === "" || v === 0 ||
      (Array.isArray(v) && v.length === 0);
  }

  function urlWhatsApp(mensaje) {
    return "https://wa.me/52" + cfg.whatsapp + "?text=" + encodeURIComponent(mensaje);
  }

  // Origen de la visita (anuncio, campaña) -------------------------------------
  // Se guarda en sessionStorage para que siga disponible al cambiar de página y se
  // manda con el formulario. Regla: se conserva la primera entrada de la sesión;
  // se reemplaza todo el conjunto solo si llega un gclid/gbraid/wbraid distinto, o
  // si lo guardado no traía ningún parámetro y la nueva entrada sí trae.
  // Si sessionStorage está bloqueado, el origen vive en memoria mientras dure la página.
  var CAMPOS_ORIGEN = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term"];
  var CLICS_ANUNCIO = ["gclid", "gbraid", "wbraid"];
  var CLAVE_ORIGEN = "mudara_origen";

  function leerOrigenGuardado() {
    try {
      var o = JSON.parse(window.sessionStorage.getItem(CLAVE_ORIGEN) || "null");
      return o && typeof o === "object" ? o : null;
    } catch (e) { return null; }
  }

  function guardarOrigen(o) {
    try { window.sessionStorage.setItem(CLAVE_ORIGEN, JSON.stringify(o)); } catch (e) { /* sin sessionStorage */ }
  }

  function tieneParametros(o) {
    return CAMPOS_ORIGEN.some(function (k) { return !!o[k]; });
  }

  var origen = (function () {
    var nuevo = {};
    try {
      var params = new URLSearchParams(location.search);
      CAMPOS_ORIGEN.forEach(function (k) {
        var v = (params.get(k) || "").trim().slice(0, 300);
        if (v) nuevo[k] = v;
      });
    } catch (e) { /* URL sin parámetros legibles */ }
    nuevo.pagina_entrada = location.pathname;

    var guardado = leerOrigenGuardado();
    var clicNuevo = CLICS_ANUNCIO.some(function (k) { return nuevo[k] && nuevo[k] !== (guardado && guardado[k]); });
    if (!guardado || clicNuevo || (!tieneParametros(guardado) && tieneParametros(nuevo))) {
      guardarOrigen(nuevo);
      return nuevo;
    }
    return guardado;
  })();

  var vieneDeAnuncio = CLICS_ANUNCIO.some(function (k) { return !!origen[k]; });

  // Medición con Google Analytics 4 (solo si config.js trae ga4Id) ------------
  var medir = function () {};
  if (/^G-[A-Z0-9]+$/.test(cfg.ga4Id || "") && location.protocol === "https:") {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", cfg.ga4Id);
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + cfg.ga4Id;
    document.head.appendChild(ga);
    medir = function (evento, datos) { window.gtag("event", evento, datos || {}); };
  }

  // Clics a WhatsApp, con el lugar desde donde se hicieron.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^='https://wa.me/']");
    if (!a) return;
    var ubicacion = a.matches(".whatsapp-flotante") ? "boton_flotante"
      : a.closest(".barra-movil") ? "barra_movil"
      : a.closest(".portada") ? "portada"
      : a.closest("[data-formulario-estado]") ? "formulario"
      : a.closest("footer") ? "pie"
      : "texto";
    medir("clic_whatsapp", { ubicacion: ubicacion });
    // Fuera del formulario: contacto directo, sin cotizar antes (no duplica generate_lead).
    if (ubicacion !== "formulario") medir("whatsapp_directo", { ubicacion: ubicacion });
  });

  // Datos de config en el HTML ------------------------------------------------
  var formatos = {
    mudanzasRealizadas: function (v) { return v + "+"; },
    anticipoPorcentaje: function (v) { return v + "%"; },
    whatsapp: function (v) { return String(v).replace(/^(\d{2})(\d{4})(\d{4})$/, "$1 $2 $3"); }
  };

  document.querySelectorAll("[data-config]").forEach(function (el) {
    var clave = el.getAttribute("data-config");
    var valor = cfg[clave];
    if (vacio(valor)) {
      var bloque = el.closest("[data-config-hide-if-empty]");
      if (bloque && !revision) bloque.hidden = true;
      return;
    }
    el.textContent = formatos[clave] ? formatos[clave](valor) : valor;
    el.classList.remove("pendiente");
    // Los bloques que nacen ocultos en el HTML (ej. mudanzas realizadas) aparecen al tener dato.
    var oculto = el.closest("[data-config-hide-if-empty][hidden]");
    if (oculto) oculto.hidden = false;
    if (el.tagName === "A" && clave === "correo") el.href = "mailto:" + valor;
    // Enlace de contacto general: abre el chat sin mensaje prellenado.
    if (el.tagName === "A" && clave === "whatsapp") el.href = "https://wa.me/52" + valor;
  });

  // Precio "Desde" de la portada --------------------------------------------------
  // 1 camioneta + gasolina, de lunes a jueves. Si faltan tarifas se queda la cifra del HTML.
  var tarifas = cfg.tarifas || {};
  var precioDesde = (Number(tarifas.precioCamioneta) + Number(tarifas.gasolinaPorCamioneta)) * Number(tarifas.factorLunesAJueves);
  if (isFinite(precioDesde) && precioDesde > 0) {
    document.querySelectorAll("[data-precio-desde]").forEach(function (el) {
      el.textContent = "$" + Math.round(precioDesde).toLocaleString("es-MX");
    });
  }

  // Ciudades frecuentes --------------------------------------------------------
  var ciudades = document.querySelector("[data-ciudades]");
  if (ciudades) {
    if (!vacio(cfg.ciudadesFrecuentes)) {
      ciudades.textContent = "";
      cfg.ciudadesFrecuentes.forEach(function (ciudad) {
        var li = document.createElement("li");
        li.textContent = ciudad;
        ciudades.appendChild(li);
      });
      ciudades.hidden = false;
    } else if (!revision) {
      ciudades.hidden = true;
    }
  }

  // Botones de WhatsApp: sin número se quedan en su ancla al formulario ---------
  // Si la visita llegó por un anuncio, el mensaje lo dice para que Alex reconozca el origen.
  if (cfg.whatsapp) {
    var mensajeFlotante = (vieneDeAnuncio && cfg.mensajeWhatsAppAnuncio) || cfg.mensajeWhatsAppGeneral || "";
    document.querySelectorAll("a[data-whatsapp]").forEach(function (a) {
      a.href = urlWhatsApp(mensajeFlotante);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  // Reseñas: solo reales; sin reseñas la sección no aparece, tampoco en revisión ---
  var resenas = document.querySelector("[data-resenas]");
  if (resenas) {
    var hayResenas = cfg.mostrarResenas === true && !vacio(cfg.resenas);
    if (hayResenas) {
      var lista = resenas.querySelector("[data-resenas-lista]");
      lista.textContent = "";
      cfg.resenas.forEach(function (r) {
        var figura = document.createElement("figure");
        figura.className = "tarjeta resena";
        var cita = document.createElement("blockquote");
        cita.textContent = r.texto;
        var pie = document.createElement("figcaption");
        pie.textContent = r.nombre + (r.colonia ? " · " + r.colonia : "");
        figura.appendChild(cita);
        figura.appendChild(pie);
        lista.appendChild(figura);
      });
      var nota = resenas.querySelector("[data-resenas-nota]");
      if (nota) nota.remove();
      resenas.hidden = false;
    } else {
      resenas.remove();
    }
    var enlace = document.querySelector("[data-resenas-enlace]");
    if (enlace && cfg.urlResenasGoogle) {
      enlace.href = cfg.urlResenasGoogle;
      enlace.classList.remove("pendiente");
    } else if (enlace && !revision) {
      enlace.remove();
    }
  }

  // Modo revisión ---------------------------------------------------------------
  if (revision) {
    document.querySelectorAll("[data-solo-revision]").forEach(function (el) { el.hidden = false; });
    // Preguntas abiertas para que Alex vea las respuestas pendientes sin abrir una por una.
    document.querySelectorAll(".preguntas-lista details").forEach(function (d) { d.open = true; });
  } else {
    document.querySelectorAll("[data-solo-revision]").forEach(function (el) { el.remove(); });
  }

  // Año del pie -------------------------------------------------------------------
  document.querySelectorAll("[data-anio]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Menú móvil --------------------------------------------------------------------
  var botonMenu = document.querySelector("[data-menu-boton]");
  var menu = document.querySelector("[data-menu]");
  if (botonMenu && menu) {
    var ponerMenu = function (abierto) {
      menu.hidden = !abierto;
      botonMenu.setAttribute("aria-expanded", String(abierto));
      botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    };
    botonMenu.addEventListener("click", function () { ponerMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) ponerMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { ponerMenu(false); botonMenu.focus(); }
    });
  }

  // Animaciones --------------------------------------------------------------------
  // El contenido es visible sin JavaScript; aquí solo se agrega el movimiento.
  var raiz = document.documentElement;
  var pocoMovimiento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Video de portada: si la persona pidió menos movimiento, se queda en la imagen fija.
  var videoPortada = document.querySelector("[data-video-portada]");
  if (videoPortada && pocoMovimiento) { videoPortada.removeAttribute("autoplay"); videoPortada.pause(); }
  if (!pocoMovimiento && "IntersectionObserver" in window) {
    raiz.classList.add("anima");
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        vigia.unobserve(el);
        el.classList.add("visto");
        // Al terminar se limpia, para que el hover de tarjetas y botones no herede el retraso.
        setTimeout(function () { el.classList.remove("aparece", "visto"); el.style.removeProperty("--retraso"); }, 1400);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    var grupos = [
      "main h2", ".titulo-seccion .intro", ".dato", ".rejilla-tarjetas > .tarjeta", ".equipo-rejilla .foto",
      ".equipo-texto .intro", ".razones li", ".galeria .galeria-item", ".cobertura-rejilla > *", ".preguntas-lista details",
      ".cotizar-texto > *", ".cotizador-form > fieldset", ".pie-columna", ".terminos > *"
    ];
    document.querySelectorAll(grupos.join(",")).forEach(function (el) {
      if (el.closest(".portada") || el.closest("[data-resultado]")) return;
      // Los hermanos entran escalonados.
      var hermanos = Array.prototype.filter.call(el.parentNode.children, function (h) { return h.tagName === el.tagName; });
      var orden = hermanos.indexOf(el);
      el.style.setProperty("--retraso", Math.min(orden, 5) * 0.08 + "s");
      el.classList.add("aparece");
      vigia.observe(el);
    });
  }

  // El encabezado se compacta al bajar.
  var encabezado = document.querySelector(".encabezado");
  if (encabezado) {
    var alBajar = function () { encabezado.classList.toggle("bajando", window.scrollY > 24); };
    window.addEventListener("scroll", alBajar, { passive: true });
    alBajar();
  }

  // Datos estructurados (los campos vacíos se omiten) ------------------------------
  var ld = {
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    name: "Mudara",
    areaServed: "Jalisco, México",
    sameAs: ["https://www.instagram.com/mudara_mx", "https://www.facebook.com/mudara_mx"]
  };
  if (cfg.urlSitio) ld.url = cfg.urlSitio;
  if (cfg.whatsapp) ld.telephone = "+52" + cfg.whatsapp;
  if (cfg.correo) ld.email = cfg.correo;
  var scriptLd = document.createElement("script");
  scriptLd.type = "application/ld+json";
  scriptLd.textContent = JSON.stringify(ld);
  document.head.appendChild(scriptLd);

  // Formulario ----------------------------------------------------------------------
  // Punto único de envío: para agregar otro destino (ej. registro de leads) se toca solo aquí.
  // Segundos desde que abrió la página: el servidor descarta envíos hechos en menos de 5 s (bots).
  var abiertaEn = Date.now();

  function enviarCotizacion(datos) {
    if (!cfg.formularioEndpoint) return Promise.reject(new Error("sin-endpoint"));
    var cuerpo = new URLSearchParams(datos);
    cuerpo.append("_subject", "Nueva solicitud de cotización · Mudara");
    cuerpo.append("_t", String(Math.round((Date.now() - abiertaEn) / 1000)));
    // Origen de la visita: solo los campos con valor.
    CAMPOS_ORIGEN.concat("pagina_entrada").forEach(function (k) {
      if (typeof origen[k] === "string" && origen[k]) cuerpo.append(k, origen[k]);
    });
    var control = new AbortController();
    var limite = setTimeout(function () { control.abort(); }, 15000);
    return fetch(cfg.formularioEndpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: cuerpo,
      signal: control.signal
    }).then(function (r) {
      clearTimeout(limite);
      if (!r.ok) throw new Error("respuesta-" + r.status);
    }, function (error) {
      clearTimeout(limite);
      throw error;
    });
  }

  var form = document.querySelector("[data-formulario]");
  if (!form) return;

  var estado = form.querySelector("[data-formulario-estado]");
  var botonEnviar = form.querySelector("[type=submit]");
  var textoBoton = botonEnviar.textContent;

  // Fecha: no permitir días pasados (fecha local, no UTC).
  var hoy = new Date();
  hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  form.querySelectorAll("input[type=date]").forEach(function (f) {
    f.min = hoy.toISOString().slice(0, 10);
  });

  // Mensajes de validación en español, definidos en cada campo con data-error.
  form.querySelectorAll("[data-error]").forEach(function (campo) {
    campo.addEventListener("invalid", function () {
      campo.setCustomValidity(campo.getAttribute("data-error"));
    });
    ["input", "change"].forEach(function (evento) {
      campo.addEventListener(evento, function () { campo.setCustomValidity(""); });
    });
  });

  // Toma los campos del HTML; agregar o quitar uno no requiere tocar este archivo.
  function leerCampos() {
    var campos = [];
    form.querySelectorAll("[name]").forEach(function (c) {
      if (!c.hasAttribute("data-mensaje")) return;
      campos.push({ nombre: c.name, etiqueta: c.getAttribute("data-mensaje"), valor: c.value.trim() });
    });
    return campos;
  }

  function mensajeWhatsApp(campos) {
    var lineas = ["Hola, quiero cotizar una mudanza."];
    campos.forEach(function (c) { lineas.push(c.etiqueta + ": " + (c.valor || "—")); });
    return lineas.join("\n");
  }

  function mostrarEstado(texto, enlace) {
    estado.textContent = texto;
    if (enlace) {
      estado.appendChild(document.createElement("br"));
      var a = document.createElement("a");
      a.href = enlace.href;
      a.textContent = enlace.texto;
      if (enlace.nuevaVentana) { a.target = "_blank"; a.rel = "noopener"; }
      estado.appendChild(a);
    }
    estado.hidden = false;
    estado.focus();
  }

  // Medición del cotizador (solo nombres de campo, nunca lo que escribe la persona).
  if ("IntersectionObserver" in window) {
    var vigiaForm = new IntersectionObserver(function (entradas) {
      if (entradas.some(function (e) { return e.isIntersecting; })) {
        medir("vista_cotizador");
        vigiaForm.disconnect();
      }
    }, { threshold: 0.25 });
    vigiaForm.observe(form);
  }
  form.addEventListener("focusin", function () { medir("inicio_cotizador"); }, { once: true });
  var camposMedidos = {};
  form.addEventListener("change", function (e) {
    var nombre = e.target && e.target.name;
    if (!nombre || camposMedidos[nombre] || e.target.matches("[data-trampa]")) return;
    camposMedidos[nombre] = true;
    medir("campo_cotizador", { campo: nombre });
  });
  // El navegador bloquea el envío si falta algo: se reporta el primer campo con problema.
  var validacionMedida = false;
  form.addEventListener("invalid", function (e) {
    if (validacionMedida) return;
    validacionMedida = true;
    medir("error_validacion", { campo: e.target.name || "desconocido" });
    setTimeout(function () { validacionMedida = false; }, 0);
  }, true);

  var enviando = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (enviando) return;

    // Campo trampa: solo lo llenan los bots. Se finge éxito y no se envía nada.
    var trampa = form.querySelector("[data-trampa]");
    if (trampa && trampa.value) {
      form.reset();
      mostrarEstado("Recibimos tus datos.");
      return;
    }

    medir("intento_envio");
    var campos = leerCampos();
    var datos = {};
    campos.forEach(function (c) { datos[c.etiqueta] = c.valor; });

    enviando = true;
    botonEnviar.disabled = true;
    botonEnviar.textContent = "Enviando…";
    estado.hidden = true;

    enviarCotizacion(datos).then(function () {
      medir("generate_lead", { formulario: "cotizador", tipo: (form.elements.tipo && form.elements.tipo.value) || "" });
      // WhatsApp se ofrece solo aquí, después de llenar el cotizador.
      var seguir = cfg.whatsapp ? {
        href: urlWhatsApp(cfg.mensajeWhatsApp || ""), texto: "Escribirnos por WhatsApp",
        nuevaVentana: window.innerWidth >= 768
      } : null;
      form.reset();
      mostrarEstado("Recibimos tus datos. Un ejecutivo de Mudara se comunicará contigo para darte una cotización más precisa.", seguir);
    }).catch(function (error) {
      medir("error_envio", { motivo: (error && error.message) || "desconocido" });
      // Nunca perder al cliente: se ofrece WhatsApp con sus datos ya escritos.
      var enlace = cfg.whatsapp ? {
        href: urlWhatsApp(mensajeWhatsApp(campos)),
        texto: "Enviar mis datos por WhatsApp",
        nuevaVentana: window.innerWidth >= 768
      } : (cfg.correo ? { href: "mailto:" + cfg.correo, texto: "Escribir a " + cfg.correo } : null);
      var sinConectar = error && error.message === "sin-endpoint" && revision;
      mostrarEstado(sinConectar
        ? "Versión de revisión: el envío al correo todavía no está conectado, así que estos datos no se enviaron."
        : "No pudimos enviar tus datos. Tu información sigue en el formulario; inténtalo de nuevo o escríbenos.", enlace);
    }).then(function () {
      enviando = false;
      botonEnviar.disabled = false;
      botonEnviar.textContent = textoBoton;
    });
  });
})();
