// Proyecto educativo: datos de ejemplo, no profesionales ni disponibilidad reales.
class Persona { constructor(nombre, documento) { this.nombre = nombre; this.documento = documento; } }
class Doctor extends Persona { constructor(nombre, documento, especialidad) { super(nombre, documento); this.especialidad = especialidad; } }
class Enfermera extends Persona {}
class Paciente extends Persona {}
class Cita {
  constructor(paciente, doctor, enfermera, fecha, hora) {
    this.id = (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    this.paciente = paciente; this.doctor = doctor; this.enfermera = enfermera;
    this.fecha = fecha; this.hora = hora; this.estado = 'Agendada';
  }
  obtenerEstado() { return this.estado; }
  cancelar() { this.estado = 'Cancelada'; }
}

const doctores = [
  new Doctor('Dra. Laura Gómez', 'D001', 'Medicina general'),
  new Doctor('Dr. Andrés Ruiz', 'D002', 'Medicina general'),
  new Doctor('Dra. Natalia Rojas', 'D003', 'Medicina general'),
  new Doctor('Dr. Carlos Méndez', 'D004', 'Pediatría'),
  new Doctor('Dra. Valentina Castro', 'D005', 'Pediatría'),
  new Doctor('Dr. Mateo Herrera', 'D006', 'Pediatría'),
  new Doctor('Dra. Camila Torres', 'D007', 'Dermatología'),
  new Doctor('Dr. Sebastián Pérez', 'D008', 'Dermatología'),
  new Doctor('Dra. Paula Ramírez', 'D009', 'Dermatología')
];
const enfermeras = [
  new Enfermera('Enf. Daniela Moreno', 'E001'),
  new Enfermera('Enf. Julián Vargas', 'E002'),
  new Enfermera('Enf. Sofía Martínez', 'E003')
];
const pacientes = [];
const citas = [];

const formulario = document.getElementById('formulario');
const selectorEspecialidad = document.getElementById('especialidad');
const selectorDoctor = document.getElementById('doctor');
const selectorEnfermera = document.getElementById('enfermera');
const mensaje = document.getElementById('mensaje');
const listaCitas = document.getElementById('citas');
const contador = document.getElementById('contador');
const equipo = document.getElementById('equipo');
const fechaInput = document.getElementById('fecha');

function agregarOpcion(select, valor, texto) {
  const opcion = document.createElement('option');
  opcion.value = valor; opcion.textContent = texto; select.appendChild(opcion);
}
function cargarSelectores() {
  const especialidades = [...new Set(doctores.map(d => d.especialidad))];
  especialidades.forEach(especialidad => agregarOpcion(selectorEspecialidad, especialidad, especialidad));
  enfermeras.forEach(enfermera => agregarOpcion(selectorEnfermera, enfermera.documento, enfermera.nombre));
  actualizarDoctores();
}
function actualizarDoctores() {
  selectorDoctor.replaceChildren();
  agregarOpcion(selectorDoctor, '', selectorEspecialidad.value ? 'Selecciona un doctor' : 'Primero selecciona una especialidad');
  const disponibles = doctores.filter(d => d.especialidad === selectorEspecialidad.value);
  disponibles.forEach(doctor => agregarOpcion(selectorDoctor, doctor.documento, doctor.nombre));
  selectorDoctor.disabled = disponibles.length === 0;
}
function mostrarEquipo() {
  equipo.replaceChildren();
  doctores.forEach(doctor => {
    const tarjeta = document.createElement('article'); tarjeta.className = 'equipo-tarjeta';
    const avatar = document.createElement('span'); avatar.className = 'avatar'; avatar.textContent = '✚';
    const nombre = document.createElement('strong'); nombre.textContent = doctor.nombre;
    const detalle = document.createElement('small'); detalle.textContent = doctor.especialidad;
    tarjeta.append(avatar, nombre, detalle); equipo.appendChild(tarjeta);
  });
}
function mostrarMensaje(texto, error = false) {
  mensaje.textContent = texto; mensaje.className = error ? 'error' : '';
}
function mostrarCitas() {
  listaCitas.replaceChildren();
  const activas = citas.filter(cita => cita.obtenerEstado() === 'Agendada');
  contador.textContent = activas.length;
  if (!activas.length) {
    const vacio = document.createElement('div'); vacio.className = 'vacio';
    const icono = document.createElement('span'); icono.className = 'icono'; icono.textContent = '📅';
    const texto = document.createElement('p'); texto.textContent = 'Todavía no hay citas registradas.';
    vacio.append(icono, texto); listaCitas.appendChild(vacio); return;
  }
  activas.sort((a,b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`));
  activas.forEach(cita => {
    const tarjeta = document.createElement('article'); tarjeta.className = 'cita';
    const top = document.createElement('div'); top.className = 'cita-top';
    const titulo = document.createElement('h3'); titulo.textContent = cita.paciente.nombre;
    const estado = document.createElement('span'); estado.className = 'estado'; estado.textContent = 'Agendada'; top.append(titulo, estado);
    tarjeta.appendChild(top);
    const datos = [
      `Documento: ${cita.paciente.documento}`,
      `${cita.fecha} · ${cita.hora}`,
      `${cita.doctor.especialidad}: ${cita.doctor.nombre}`,
      `Enfermería: ${cita.enfermera.nombre}`
    ];
    datos.forEach(valor => { const p = document.createElement('p'); p.textContent = valor; tarjeta.appendChild(p); });
    const boton = document.createElement('button'); boton.type = 'button'; boton.className = 'cancelar'; boton.textContent = 'Cancelar cita';
    boton.addEventListener('click', () => { cita.cancelar(); mostrarCitas(); mostrarMensaje('Cita cancelada.'); });
    tarjeta.appendChild(boton); listaCitas.appendChild(tarjeta);
  });
}
selectorEspecialidad.addEventListener('change', actualizarDoctores);
formulario.addEventListener('submit', function(evento) {
  evento.preventDefault();
  const nombre = document.getElementById('nombre').value.trim();
  const documento = document.getElementById('documento').value.trim();
  const fecha = fechaInput.value;
  const hora = document.getElementById('hora').value;
  const doctor = doctores.find(d => d.documento === selectorDoctor.value);
  const enfermera = enfermeras.find(e => e.documento === selectorEnfermera.value);
  if (!nombre || !documento || !fecha || !hora || !doctor || !enfermera || doctor.especialidad !== selectorEspecialidad.value) {
    mostrarMensaje('Completa todos los datos y selecciona un doctor válido.', true); return;
  }
  if (new Date(`${fecha}T${hora}`).getTime() <= Date.now()) {
    mostrarMensaje('Selecciona una fecha y hora futuras.', true); return;
  }
  let paciente = pacientes.find(p => p.documento === documento);
  if (paciente && paciente.nombre.toLocaleLowerCase() !== nombre.toLocaleLowerCase()) {
    mostrarMensaje('Ese documento ya pertenece a otro nombre.', true); return;
  }
  const ocupada = citas.some(cita => cita.obtenerEstado() === 'Agendada' && cita.fecha === fecha && cita.hora === hora &&
    (cita.doctor.documento === doctor.documento || cita.enfermera.documento === enfermera.documento || cita.paciente.documento === documento));
  if (ocupada) { mostrarMensaje('El paciente o el personal ya tiene una cita a esa hora.', true); return; }
  if (!paciente) { paciente = new Paciente(nombre, documento); pacientes.push(paciente); }
  citas.push(new Cita(paciente, doctor, enfermera, fecha, hora));
  mostrarCitas(); formulario.reset(); actualizarDoctores(); mostrarMensaje('¡Cita agendada correctamente!');
});
fechaInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
cargarSelectores(); mostrarEquipo(); mostrarCitas();
