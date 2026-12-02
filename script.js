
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
// 02. ELEMENTOS DEL DOCUMENTO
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

const reducir = matchMedia(

    "(prefers-reduced-motion: reduce)"

);

const movil = matchMedia(

    "(max-width: 600px)"

);


// ==========================================
// 03. FECHA Y ESTADOS DE LA APLICACIÓN
// ==========================================

// Perú utiliza UTC-05:00.

const fechaEvento = new Date(

    `${evento.fecha}T${evento.hora}:00-05:00`

);

const fechaValida = Number.isFinite(

    fechaEvento.getTime()

);

// Estados posibles:
// cerrado, abriendo y abierto.

let estado = "cerrado";

let observador;

let intervalo;


// ==========================================
// 04. CARGAR INFORMACIÓN DEL EVENTO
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

    $("nombre-promocion").hidden = !evento.nombre.trim();

    $("lugar").textContent = evento.lugar;

    $("direccion").textContent = evento.direccion;

    document.title =

        `Invitación | Promoción ${evento.promocion} — ${evento.grado}`;

    // Validación de fecha.

    if (!fechaValida) {

        $("dia-semana").textContent = "";

        $("dia").textContent = "—";

        $("mes").textContent = "Fecha por confirmar";

        $("anio-evento").textContent = "";

        $("hora").textContent = "Por confirmar";

        return;

    }

    // Formato según la zona horaria de Perú.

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
// 05. CONTROL SEGURO DE ANIMACIONES
// ==========================================

// Esta función espera a que termine una
// animación específica.
//
// Incluye un límite de seguridad y detecta
// si la animación se cancela o interrumpe.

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

        // Verificar que terminó la animación correcta.

        function alTerminar(e) {

            if (

                e.target === el &&

                e.animationName === nombre

            ) {

                terminar();

            }

        }

        // Si el usuario cambia de pestaña,
        // evitar que la apertura quede bloqueada.

        function alOcultar() {

            if (document.hidden) {

                terminar();

            }

        }

        // Respetar las preferencias de movimiento.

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

        // Temporizador de respaldo.

        timer = setTimeout(terminar, limite);

    });

}


// ==========================================
// 06. GENERADOR DE PARTÍCULAS DORADAS
// ==========================================

function crearParticulas() {

    particulas.replaceChildren();

    if (reducir.matches) {

        return;

    }

    const fragmento = document.createDocumentFragment();

    // Reducir la carga en dispositivos móviles.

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
// 07. DESTELLOS DE APERTURA DEL SELLO
// ==========================================

function destellos() {

    if (reducir.matches) {

        return;

    }

    const r = $("sello").getBoundingClientRect();

    const fragmento = document.createDocumentFragment();

    const cantidad = movil.matches ? 12 : 24;

    for (let i = 0; i < cantidad; i++) {

        const p = document.createElement("span");

        const angulo = Math.random() * Math.PI * 2;

        const distancia = 45 + Math.random() * 95;

        p.className = "destello";

        // Posición inicial: centro del sello.

        p.style.setProperty(

            "--x",

            `${r.left + r.width / 2}px`

        );

        p.style.setProperty(

            "--y",

            `${r.top + r.height / 2}px`

        );

        // Dirección de desplazamiento.

        p.style.setProperty(

            "--dx",

            `${Math.cos(angulo) * distancia}px`

        );

        p.style.setProperty(

            "--dy",

            `${Math.sin(angulo) * distancia}px`

        );

        // Eliminar la partícula cuando
        // termine su animación.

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
// 08. ANIMACIONES DURANTE EL DESPLAZAMIENTO
// ==========================================

function iniciarRevelado() {

    observador?.disconnect();

    const elementos = document.querySelectorAll(

        ".revelar"

    );

    // Alternativa para dispositivos con
    // movimiento reducido o navegadores antiguos.

    if (

        reducir.matches ||

        !("IntersectionObserver" in window)

    ) {

        invitacion.classList.remove("animaciones");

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

        // Mostrar inmediatamente los elementos
        // que ya se encuentran dentro de la pantalla.

        if (

            el.getBoundingClientRect().top < window.innerHeight

        ) {

            el.classList.add("visible");

        }

        // Animar únicamente los elementos restantes.

        if (!el.classList.contains("visible")) {

            observador.observe(el);

        }

    });

}


// ==========================================
// 09. APERTURA DEL SOBRE CORREGIDA
// ==========================================

async function abrirInvitacion() {

    // Evitar aperturas duplicadas.

    if (estado !== "cerrado") {

        return;

    }

    estado = "abriendo";

    // Bloquear ambos botones durante la apertura.

    boton.disabled = true;

    tocarSobre.disabled = true;

    $("estado-apertura").textContent =

        "Abriendo tu invitación…";

    try {

        // FASE 1:
        // Abrir el sello y elevar la tarjeta.

        if (!reducir.matches) {

            destellos();

            const finCarta = esperarAnimacion(

                carta,

                "elevar-carta",

                2100

            );

            sobre.classList.add("abriendo");

            // Esperar a que termine la elevación.

            await finCarta;

        }

        // FASE 2:
        // Preparar la invitación principal detrás
        // de la portada, sin desplazar el sobre.

        invitacion.hidden = false;

        invitacion.inert = true;

        window.scrollTo(0, 0);

        // FASE 3:
        // Desvanecer la portada suavemente.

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

        // FASE 4:
        // Garantizar que la invitación siempre
        // termine abierta, incluso si algún
        // efecto visual falla.

        portada.hidden = true;

        invitacion.hidden = false;

        invitacion.inert = false;

        document.documentElement.classList.remove(

            "intro-activa"

        );

        estado = "abierto";

        window.scrollTo(0, 0);

        invitacion.focus({

            preventScroll: true

        });

        iniciarRevelado();

        actualizarArriba();

    }

}


// ==========================================
// 10. CUENTA REGRESIVA EN TIEMPO REAL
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

    Object.entries(unidades).forEach(([id, valor]) => {

        const texto = String(valor).padStart(2, "0");

        // Actualizar únicamente los valores
        // que realmente hayan cambiado.

        if ($(id).textContent !== texto) {

            $(id).textContent = texto;

        }

    });

    // Cuando llegue la fecha del evento.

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
// 11. INICIAR CUENTA REGRESIVA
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
// 12. BOTÓN PARA REGRESAR ARRIBA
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
// 13. ADAPTACIÓN A DISPOSITIVOS MÓVILES
// ==========================================

// Regenerar las partículas únicamente cuando
// cambia el tipo de tamaño de pantalla.

movil.addEventListener?.(

    "change",

    crearParticulas

);


// ==========================================
// 14. PREFERENCIAS DE ACCESIBILIDAD
// ==========================================

reducir.addEventListener?.("change", () => {

    crearParticulas();

    if (estado === "abierto") {

        iniciarRevelado();

    }

});


// ==========================================
// 15. OPTIMIZACIÓN DE RECURSOS
// ==========================================

// Pausar animaciones decorativas y contador
// cuando el usuario cambia de pestaña.

document.addEventListener("visibilitychange", () => {

    document.documentElement.classList.toggle(

        "pausada",

        document.hidden

    );

    if (document.hidden) {

        clearInterval(intervalo);

    } else {

        iniciarCuenta();

    }

});


// ==========================================
// 16. INICIALIZACIÓN DE LA APLICACIÓN
// ==========================================

cargarDatos();

crearParticulas();

iniciarCuenta();

// Abrir desde el botón principal.

boton.addEventListener(

    "click",

    abrirInvitacion

);

// Abrir tocando directamente el sobre.

tocarSobre.addEventListener(

    "click",

    abrirInvitacion

);

// Mostrar la portada inicial.

invitacion.hidden = true;

portada.hidden = false;

document.documentElement.classList.add(

    "intro-activa"

);
