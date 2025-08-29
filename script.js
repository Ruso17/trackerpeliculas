let series = JSON.parse(localStorage.getItem("series")) || [];

function guardarSeries() {
  localStorage.setItem("series", JSON.stringify(series));
}

function renderSeries() {
  const filtro = document.getElementById("buscador").value.toLowerCase();
  const tabla = document.getElementById("tablaSeries");
  const cards = document.getElementById("cardsSeries");
  const selectSerie = document.getElementById("selectSerie");

  tabla.innerHTML = "";
  cards.innerHTML = "";
  selectSerie.innerHTML = "";
  selectSerie.innerHTML += `<option value="" disabled selected>Elegir serie</option>`;

  series
    .filter(s => s.nombre.toLowerCase().includes(filtro))
    .forEach((s, sIndex) => {
      // Select
      selectSerie.innerHTML += `<option value="${sIndex}">${s.nombre}</option>`;

      // Tabla
      const capsTabla = s.capitulos.map((c, cIndex) => `
        <li class="d-flex justify-content-between align-items-center mb-1">
          <span>T${c.temporada} C${c.capitulo} - ${c.clave}</span>
          <div class="d-flex gap-1">
            <button class="btn btn-sm btn-outline-primary" onclick="editarCap(${sIndex},${cIndex})">
              <i class="fa fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarCap(${sIndex},${cIndex})">
              <i class="fa fa-trash"></i>
            </button>
          </div>
        </li>
      `).join("");

      tabla.innerHTML += `
        <tr>
          <td>${s.nombre}</td>
          <td><ul class="list-unstyled mb-0">${capsTabla}</ul></td>
        </tr>
      `;

      // Cards
      const capsCard = s.capitulos.map((c, cIndex) => `
        <li class="d-flex justify-content-between align-items-center mb-1">
          <span>T${c.temporada} C${c.capitulo} - ${c.clave}</span>
          <div>
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editarCap(${sIndex},${cIndex})">
              <i class="fa fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarCap(${sIndex},${cIndex})">
              <i class="fa fa-trash"></i>
            </button>
          </div>
        </li>
      `).join("");
      cards.innerHTML += `
        <div class="card mb-3 shadow-sm">
          <div class="card-body">
            <h5 class="card-title">${s.nombre}</h5>
            <ul class="list-unstyled">${capsCard}</ul>
          </div>
        </div>
      `;
    });
}

document.getElementById("formAgregar").addEventListener("submit", e => {
  e.preventDefault();
  const nombre = document.getElementById("nombreSerie").value.trim();
  const temporada = parseInt(document.getElementById("temporada").value);
  const capitulo = parseInt(document.getElementById("capitulo").value);
  const clave = document.getElementById("clave").value.trim();

  if (series.some(s => s.nombre.toLowerCase() === nombre.toLowerCase())) {
    Swal.fire({ icon: "error", title: "Serie existente", text: "Ya agregaste esa serie", confirmButtonColor: '#3085d6', cancelButtonColor: '#d33'});
    return;
  }

  series.push({ nombre, capitulos: [{ temporada, capitulo, clave }] });
  guardarSeries(); renderSeries();
  e.target.reset();
  bootstrap.Modal.getInstance(document.getElementById("modalAgregar")).hide();
  Swal.fire({ icon: "success", title: "Serie agregada", confirmButtonColor: '#3085d6', cancelButtonColor: '#d33'});
});

document.getElementById("formRegistro").addEventListener("submit", e => {
  e.preventDefault();

  const sIndex = parseInt(document.getElementById("selectSerie").value);
  const temporada = parseInt(document.getElementById("registroTemporada").value);
  const capitulo = parseInt(document.getElementById("registroCapitulo").value);
  const clave = document.getElementById("registroClave").value.trim();

  const serie = series[sIndex];

  // Validación de capítulo duplicado
  const capDuplicado = serie.capitulos.some(c =>
    c.temporada === temporada &&
    c.capitulo === capitulo &&
    c.clave.toLowerCase() === clave.toLowerCase()
  );

  if (capDuplicado) {
    Swal.fire({
      icon: "error",
      title: "Capítulo duplicado",
      text: "Ya existe un capítulo con esa temporada, número y clave en esta serie",
      confirmButtonColor: '#3085d6', 
      cancelButtonColor: '#d33'
    });
    return; // Detiene el guardado
  }

  // Si no está duplicado, agregar capítulo
  serie.capitulos.push({ temporada, capitulo, clave });
  guardarSeries();
  renderSeries();

  e.target.reset();
  bootstrap.Modal.getInstance(document.getElementById("modalRegistro")).hide();
  Swal.fire({ icon: "success", title: "Registro agregado", confirmButtonColor: '#3085d6', cancelButtonColor: '#d33'});
});


function editarCap(sIndex, cIndex) {
  const cap = series[sIndex].capitulos[cIndex];
  document.getElementById("editSerieIndex").value = sIndex;
  document.getElementById("editCapIndex").value = cIndex;
  document.getElementById("editNombre").value = series[sIndex].nombre;
  document.getElementById("editTemporada").value = cap.temporada;
  document.getElementById("editCapitulo").value = cap.capitulo;
  document.getElementById("editClave").value = cap.clave;
  new bootstrap.Modal(document.getElementById("modalEditar")).show();
}

document.getElementById("formEditar").addEventListener("submit", e => {
  e.preventDefault();

  const sIndex = parseInt(document.getElementById("editSerieIndex").value);
  const cIndex = parseInt(document.getElementById("editCapIndex").value);
  const temporada = parseInt(document.getElementById("editTemporada").value);
  const capitulo = parseInt(document.getElementById("editCapitulo").value);
  const clave = document.getElementById("editClave").value.trim();

  const serie = series[sIndex];

  // Validación de duplicado, excluyendo el capítulo que estamos editando
  const capDuplicado = serie.capitulos.some((c, index) =>
    index !== cIndex &&
    c.temporada === temporada &&
    c.capitulo === capitulo &&
    c.clave.toLowerCase() === clave.toLowerCase()
  );

  if (capDuplicado) {
    Swal.fire({
      icon: "error",
      title: "Capítulo duplicado",
      text: "Ya existe un capítulo con esa temporada, número y clave en esta serie",
      confirmButtonColor: '#3085d6', 
      cancelButtonColor: '#d33'
    });
    return; // Detiene la edición
  }

  // Si no está duplicado, actualizar capítulo
  serie.capitulos[cIndex] = { temporada, capitulo, clave };
  guardarSeries();
  renderSeries();

  bootstrap.Modal.getInstance(document.getElementById("modalEditar")).hide();
  Swal.fire({ icon: "success", title: "Capítulo editado correctamente", confirmButtonColor: '#3085d6', cancelButtonColor: '#d33'});
});

function eliminarCap(sIndex, cIndex) {
  Swal.fire({
    icon: "warning", title: "¿Eliminar?", text: "Este capítulo será eliminado",
    showCancelButton: true, confirmButtonText: "Sí, eliminar", cancelButtonText: 'Cancelar', confirmButtonColor: '#3085d6', cancelButtonColor: '#d33'
  }).then(res => {
    if (res.isConfirmed) {
      series[sIndex].capitulos.splice(cIndex, 1);
      if (series[sIndex].capitulos.length === 0) {
        series.splice(sIndex, 1); // borrar serie vacía
      }
      guardarSeries(); renderSeries();
      Swal.fire({ icon: "success", title: "Capítulo eliminado correctamente", confirmButtonColor: '#3085d6', cancelButtonColor: '#d33'});
    }
  });
}


document.getElementById("buscador").addEventListener("input", renderSeries);

renderSeries();

