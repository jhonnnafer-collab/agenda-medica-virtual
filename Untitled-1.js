// Mostramos mensajes de éxito o de error.
function mostrarMensaje(, error = false) {
    mensaje.textContent = texto;
    mensaje.className = error ? "error" : "";
}

// Evento submit: se ejecuta al enviar el formulario.
formulario.addEventListener("submit", function(evento) {
    evento.preventDefault(); // Evita que la página se recargue.

    // 1. Leemos los valores escritos por el usuario.


    const nombre = document.getElementById("nombre").value.trim();
    const documento = document.getElementById("documento").value.trim();
    const fecha = document.getElementById("fecha").value;
    const hora = document.getElementById("hora").value;




    
    // 2. Buscamos los objetos Doctor y Enfermera seleccionados.
    const doctor = doctores.find(d => d.documento === selectorDoctor.value);
    const enfermera = enfermeras.find(e => e.documento === selectorEnfermera.value);

    // 3. Validamos los datos antes de crear la cita.

    if (!nombre || !documento || !fecha || !hora || !doctor || !enfermera) {
        mostrarMensaje("Completa todos los datos.", true);
        return;
                    }
                             if (new Date(`${fecha}T${hora}`) <= new Date()) {
        mostrarMensaje("Selecciona una fecha y hora futuras.", true);
        return;
    }

    // Buscamos al paciente para no duplicar su documento.
    let paciente = pacientes.find(p => p.documento === documento);
    if (paciente && paciente.nombre.toLowerCase() !== nombre.toLowerCase()) {
        mostrarMensaje("Ese documento ya pertenece a otro nombre.", true);
        return;
    }

    // Evitamos dos citas activas para una persona en la misma hora.
    const ocupada = citas.some(cita =>
        cita.obtenerEstado() === "Agendada" &&
        cita.fecha === fecha && cita.hora === hora &&
        (cita.doctor === doctor || cita.enfermera === enfermera ||
         cita.paciente.documento === documento)
    );
    if (ocupada) {
        mostrarMensaje("El paciente o el personal ya tiene una cita a esa hora.", true);
        return;
    }

    // 4. Creamos el paciente si todavía no existe.
    if (!paciente) {
        paciente = new Paciente(nombre, documento);
        pacientes.push(paciente);
    }

    // 5. Creamos la cita asociando objetos, no solo textos.
    const nuevaCita = new Cita(paciente, doctor, enfermera, fecha, hora);
    citas.push(nuevaCita);

    // 6. Actualizamos la interfaz y limpiamos el formulario.
    mostrarCitas();
    formulario.reset();
    mostrarMensaje("¡Cita agendada correctamente!");
});