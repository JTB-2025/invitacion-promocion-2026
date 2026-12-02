
// ==========================================
// 01. CONFIGURACIÓN GENERAL DEL EVENTO
// ==========================================

const evento = {
    promocion: "2026",

    grado: "6.º «C»",

    nombre: "",

    fecha: "2026-12-19",

    hora: "16:00",

    lugar: "Local Comunal de Columna Pasco",

    direccion: "Cerro de Pasco",

    zonaHoraria: "America/Lima"
};


// ==========================================
// 02. CONFIGURACIÓN DE LA MÚSICA
// ==========================================

const configuracionMusica = {

    // Volumen entre 0 y 1.
    volumen: 0.35,

    // Repetir la canción automáticamente.
    repetir: true,

    // Reproducir al abrir la invitación.
    reproducirAlAbrir: true

};


// ==========================================
// 03. ELEMENTOS DEL DOCUMENTO
// ==========================================

const $ = id => document.getElementById(id);

const portada = $("portada");
const invitacion = $("invitacion");

const sobre = $("sobre");
const carta = $("carta");

const boton = $("abrir-invitacion");
const tocarSobre = $("tocar-sobre");

const arriba = $("volver-arriba");
const particulas = $("particulas");

// Elementos de música.

const musica = $("musica-fondo");
const panelMusica = $("panel-musica");
const controlMusica = $("control-musica");
const textoMusica = $("texto-musica");
const simboloMusica = $("simbolo-musica");
const estadoMusica = $("estado-musica");

// Preferencias del dispositivo.

const reducir = matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const movil = matchMedia(
    "(max-width: 600px)"
);


// ==========================================
// 04. FECHA Y ESTADOS DE LA APLICACIÓN
// ==========================================

// Zona horaria de Perú: UTC-05:00.

const fechaEvento = new Date(
    `${evento.fecha}T${evento.hora}:00-05:00`
);

const fechaValida = Number.isFinite(
    fechaEvento.getTime()
);

let estado = "cerrado";

let observador;
let intervalo;


// ==========================================
// 05. CARGAR INFORMACIÓN DEL EVENTO
// ==========================================

function cargarDatos() {

    document.querySelectorAll("[data-anio]")
        .forEach(el => {
            el.textContent = evento.promocion;
        });

    document.querySelectorAll("[data-grado]")
        .forEach(el => {
            el.textContent = evento.grado;
        });

    $("nombre-promocion").textContent = evento.nombre;

    $("nombre-promocion").hidden =
        !evento.nombre.trim();

    $("lugar").textContent = evento.lugar;

    $("direccion").textContent = evento.direccion;

    document.title =
        `Invitación | Promoción ${evento.promocion} — ${evento.grado}`;

    // Validar la fecha.

    if (!fechaValida) {

        $("dia-semana").textContent = "";

        $("dia").textContent = "—";

        $("mes").textContent = "Fecha por confirmar";

        $("anio-evento").textContent = "";

        $("hora").textContent = "Por confirmar";

        return;

    }

    // Formatear la fecha según la zona horaria de Perú.

    const formato = opciones =>

        new Intl.DateTimeFormat("es-PE", {
            timeZone: evento.zonaHoraria,
            ...opciones
        }).format(fechaEvento);

    $("dia-semana").textContent = formato({
        weekday: "long"
    });

    $("dia").textContent = formato({
        day: "numeric"
    });

    const mes = formato({
        month: "long"
    });

    $("mes").textContent =
        mes[0].toUpperCase() + mes.slice(1);

    $("anio-evento").textContent = formato({
        year: "numeric"
    });

    $("hora").textContent = formato({
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });

    $("cuenta-regresiva").hidden = false;

}


// ==========================================
// 06. CONFIGURAR REPRODUCTOR DE MÚSICA
// ==========================================

function configurarMusica() {

    // Limitar el volumen al rango permitido.

    musica.volume = Math.max(
        0,
        Math.min(1, configuracionMusica.volumen)
    );

    musica.loop = configuracionMusica.repetir;

    actualizarControlMusica();

}


// ==========================================
// 07. ACTUALIZAR BOTÓN MUSICAL
// ==========================================

function actualizarControlMusica() {

    const reproduciendo =

        !musica.paused &&
        !musica.ended &&
        !musica.error;

    controlMusica.classList.toggle(
        "reproduciendo",
        reproduciendo
    );

    if (reproduciendo) {

        textoMusica.textContent = "Pausar música";

        simboloMusica.setAttribute(
            "href",
            "#i-pausa"
        );

        controlMusica.setAttribute(
            "aria-label",
            "Pausar música"
        );

    } else {

        textoMusica.textContent = "Activar música";

        simboloMusica.setAttribute(
            "href",
            "#i-musica"
        );

        controlMusica.setAttribute(
            "aria-label",
            "Activar música"
        );

    }

}


// ==========================================
// 08. MENSAJES DEL REPRODUCTOR
// ==========================================

function mostrarMensajeMusica(mensaje) {

    estadoMusica.textContent = mensaje;

    estadoMusica.hidden = false;

}

function ocultarMensajeMusica() {

    estadoMusica.textContent = "";

    estadoMusica.hidden = true;

}


// ==========================================
// 09. REPRODUCIR MÚSICA
// ==========================================

async function reproducirMusica() {

    ocultarMensajeMusica();

    try {

        // Si ocurrió un error anterior,
        // intentar cargar nuevamente el archivo.

        if (musica.error) {

            musica.load();

        }

        // Iniciar la reproducción directamente
        // desde la interacción del usuario.

        await musica.play();

        actualizarControlMusica();

    } catch (error) {

        // No mostrar un error si el usuario
        // ha pausado voluntariamente la música.

        if (error.name === "AbortError") {

            actualizarControlMusica();

            return;

        }

        // El navegador puede bloquear la reproducción.

        if (error.name === "NotAllowedError") {

            mostrarMensajeMusica(
                "Toca el botón para activar la música."
            );

        } else {

            mostrarMensajeMusica(
                "No se pudo cargar la música de fondo."
            );

        }

        actualizarControlMusica();

        console.warn(
            "No se pudo reproducir la música:",
            error
        );

    }

}


// ==========================================
// 10. PAUSAR Y REANUDAR MÚSICA
// ==========================================

controlMusica.addEventListener("click", () => {

    if (musica.paused || musica.ended || musica.error) {

        reproducirMusica();

    } else {

        musica.pause();

        ocultarMensajeMusica();

        actualizarControlMusica();

    }

});


// ==========================================
// 11. EVENTOS DEL REPRODUCTOR
// ==========================================

musica.addEventListener("play", () => {

    actualizarControlMusica();

});

musica.addEventListener("playing", () => {

    ocultarMensajeMusica();

    actualizarControlMusica();

});

musica.addEventListener("pause", () => {

    actualizarControlMusica();

});

musica.addEventListener("ended", () => {

    actualizarControlMusica();

});

musica.addEventListener("error", () => {

    mostrarMensajeMusica(
        "No se encontró o no se pudo abrir musica.mp3."
    );

    actualizarControlMusica();

});


// ==========================================
// 12. CONTROL SEGURO DE ANIMACIONES
// ==========================================

function esperarAnimacion(el, nombre, limite) {

    if (reducir.matches || document.hidden) {

        return Promise.resolve();

    }

    return new Promise(resolve => {

        let timer;

        function terminar() {

            clearTimeout(timer);

            el.removeEventListener(
                "animationend",
                alTerminar
            );

            el.removeEventListener(
                "animationcancel",
                alTerminar
            );

            document.removeEventListener(
                "visibilitychange",
                alOcultar
            );

            reducir.removeEventListener?.(
                "change",
                alReducir
            );

            resolve();

        }

        function alTerminar(e) {

            if (
                e.target === el &&
                e.animationName === nombre
            ) {

                terminar();

            }

        }

        function alOcultar() {

            if (document.hidden) {

                terminar();

            }

        }

        function alReducir() {

            if (reducir.matches) {

                terminar();

            }

        }

        el.addEventListener(
            "animationend",
            alTerminar
        );

        el.addEventListener(
            "animationcancel",
            alTerminar
        );

        document.addEventListener(
            "visibilitychange",
            alOcultar
        );

        reducir.addEventListener?.(
            "change",
            alReducir
        );

        // Respaldo si la animación se interrumpe.

        timer = setTimeout(
            terminar,
            limite
        );

    });

}


// ==========================================
// 13. GENERADOR DE PARTÍCULAS DORADAS
// ==========================================

function crearParticulas() {

    particulas.replaceChildren();

    if (reducir.matches) {

        return;

    }

    const fragmento =
        document.createDocumentFragment();

    // Menos partículas para mejorar
    // el rendimiento en celulares.

    const cantidad = movil.matches ? 14 : 28;

    for (let i = 0; i < cantidad; i++) {

        const p = document.createElement("span");

        p.className = "particula";

        p.style.setProperty(
            "--x",
            `${Math.random() * 100}%`
        );

        p.style.setProperty(
            "--tam",
            `${1 + Math.random() * 2.5}px`
        );

        p.style.setProperty(
            "--dur",
            `${10 + Math.random() * 12}s`
        );

        p.style.setProperty(
            "--delay",
            `${-Math.random() * 20}s`
        );

        p.style.setProperty(
            "--dx",
            `${Math.random() * 70 - 35}px`
        );

        fragmento.append(p);

    }

    particulas.append(fragmento);

}


// ==========================================
// 14. DESTELLOS DORADOS
// ==========================================

function destellos() {

    if (reducir.matches) {

        return;

    }

    const r = $("sello").getBoundingClientRect();

    const fragmento =
        document.createDocumentFragment();

    const cantidad = movil.matches ? 12 : 24;

    for (let i = 0; i < cantidad; i++) {

        const p = document.createElement("span");

        const angulo = Math.random() * Math.PI * 2;

        const distancia = 45 + Math.random() * 95;

        p.className = "destello";

        p.style.setProperty(
            "--x",
            `${r.left + r.width / 2}px`
        );

        p.style.setProperty(
            "--y",
            `${r.top + r.height / 2}px`
        );

        p.style.setProperty(
            "--dx",
            `${Math.cos(angulo) * distancia}px`
        );

        p.style.setProperty(
            "--dy",
            `${Math.sin(angulo) * distancia}px`
        );

        p.addEventListener(
            "animationend",
            () => p.remove(),
            { once: true }
        );

        fragmento.append(p);

    }

    particulas.append(fragmento);

}


// ==========================================
// 15. ANIMACIONES DURANTE EL SCROLL
// ==========================================

function iniciarRevelado() {

    observador?.disconnect();

    const elementos =
        document.querySelectorAll(".revelar");

    // Alternativa para navegadores antiguos
    // o usuarios con movimiento reducido.

    if (

        reducir.matches ||

        !("IntersectionObserver" in window)

    ) {

        invitacion.classList.remove(
            "animaciones"
        );

        return;

    }

    invitacion.classList.add("animaciones");

    observador = new IntersectionObserver(

        entradas => {

            entradas.forEach(entrada => {

                if (entrada.isIntersecting) {

                    entrada.target.classList.add(
                        "visible"
                    );

                    observador.unobserve(
                        entrada.target
                    );

                }

            });

        },

        {
            threshold: 0
        }

    );

    elementos.forEach(el => {

        if (
            el.getBoundingClientRect().top <
            window.innerHeight
        ) {

            el.classList.add("visible");

        }

        if (!el.classList.contains("visible")) {

            observador.observe(el);

        }

    });

}


// ==========================================
// 16. APERTURA DE LA INVITACIÓN CON MÚSICA
// ==========================================

async function abrirInvitacion() {

    // Impedir pulsaciones duplicadas.

    if (estado !== "cerrado") {

        return;

    }

    estado = "abriendo";

    boton.disabled = true;

    tocarSobre.disabled = true;

    $("estado-apertura").textContent =
        "Abriendo tu invitación…";


    // FASE 1:
    // Reproducir música desde el clic inicial.
    //
    // IMPORTANTE:
    // No utilizar await aquí, para evitar
    // que la música bloquee la apertura.

    if (configuracionMusica.reproducirAlAbrir) {

        reproducirMusica();

    }


    try {

        // FASE 2:
        // Abrir el sobre y elevar la tarjeta.

        if (!reducir.matches) {

            destellos();

            const finCarta = esperarAnimacion(

                carta,

                "elevar-carta",

                2100

            );

            sobre.classList.add("abriendo");

            await finCarta;

        }


        // FASE 3:
        // Preparar la invitación principal.

        invitacion.hidden = false;

        invitacion.inert = true;

        window.scrollTo(0, 0);


        // FASE 4:
        // Desvanecer la portada.

        if (!reducir.matches) {

            const finPortada = esperarAnimacion(

                portada,

                "salida",

                800

            );

            portada.classList.add("salida");

            await finPortada;

        }

    } finally {

        // FASE 5:
        // Garantizar la apertura del contenido.

        portada.hidden = true;

        invitacion.hidden = false;

        invitacion.inert = false;

        document.documentElement.classList.remove(
            "intro-activa"
        );

        estado = "abierto";

        window.scrollTo(0, 0);


        // FASE 6:
        // Mostrar el control musical.

        panelMusica.hidden = false;

        actualizarControlMusica();


        // FASE 7:
        // Activar las animaciones de la página.

        invitacion.focus({
            preventScroll: true
        });

        iniciarRevelado();

        actualizarArriba();

    }

}


// ==========================================
// 17. CUENTA REGRESIVA
// ==========================================

function actualizarCuenta() {

    if (!fechaValida) {

        return false;

    }

    const diferencia =
        fechaEvento.getTime() - Date.now();

    const total = Math.max(

        0,

        Math.ceil(diferencia / 1000)

    );

    const unidades = {

        dias: Math.floor(total / 86400),

        horas: Math.floor(total / 3600) % 24,

        minutos: Math.floor(total / 60) % 60,

        segundos: total % 60

    };

    // Actualizar solamente los números
    // que realmente hayan cambiado.

    Object.entries(unidades).forEach(
        ([id, valor]) => {

            const texto = String(valor)
                .padStart(2, "0");

            if ($(id).textContent !== texto) {

                $(id).textContent = texto;

            }

        }
    );

    // Cuando llegue el día del evento.

    if (diferencia <= 0) {

        $("titulo-cuenta").textContent =
            "¡Llegó nuestro gran día!";

        $("texto-cuenta").textContent =
            "Es momento de celebrar nuestra promoción.";

        return false;

    }

    return true;

}


// ==========================================
// 18. INICIAR CUENTA REGRESIVA
// ==========================================

function iniciarCuenta() {

    clearInterval(intervalo);

    if (actualizarCuenta() && !document.hidden) {

        intervalo = setInterval(() => {

            if (!actualizarCuenta()) {

                clearInterval(intervalo);

            }

        }, 1000);

    }

}


// ==========================================
// 19. BOTÓN VOLVER ARRIBA
// ==========================================

function actualizarArriba() {

    arriba.hidden =

        estado !== "abierto" ||

        window.scrollY < 450;

}

let scrollPendiente = false;

window.addEventListener(

    "scroll",

    () => {

        if (scrollPendiente) {

            return;

        }

        scrollPendiente = true;

        requestAnimationFrame(() => {

            actualizarArriba();

            scrollPendiente = false;

        });

    },

    { passive: true }

);

arriba.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: reducir.matches

            ? "auto"

            : "smooth"

    });

});


// ==========================================
// 20. ADAPTACIÓN A DISPOSITIVOS MÓVILES
// ==========================================

movil.addEventListener?.(

    "change",

    crearParticulas

);


// ==========================================
// 21. PREFERENCIAS DE ACCESIBILIDAD
// ==========================================

reducir.addEventListener?.("change", () => {

    crearParticulas();

    if (estado === "abierto") {

        iniciarRevelado();

    }

});


// ==========================================
// 22. OPTIMIZACIÓN DE RECURSOS
// ==========================================

document.addEventListener(
    "visibilitychange",
    () => {

        document.documentElement.classList.toggle(

            "pausada",

            document.hidden

        );

        if (document.hidden) {

            clearInterval(intervalo);

        } else {

            iniciarCuenta();

            actualizarControlMusica();

        }

    }
);


// ==========================================
// 23. INICIALIZACIÓN DE LA APLICACIÓN
// ==========================================

function iniciarAplicacion() {

    cargarDatos();

    configurarMusica();

    crearParticulas();

    iniciarCuenta();

    // Apertura desde el botón.

    boton.addEventListener(

        "click",

        abrirInvitacion

    );

    // Apertura tocando el sobre.

    tocarSobre.addEventListener(

        "click",

        abrirInvitacion

    );

    // Estado inicial de la página.

    invitacion.hidden = true;

    portada.hidden = false;

    panelMusica.hidden = true;

    arriba.hidden = true;

    document.documentElement.classList.add(
        "intro-activa"
    );

}

iniciarAplicacion();
