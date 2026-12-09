const API_URL = "http://localhost:4444/usuarios";

const userForm = document.getElementById("user-form");
const userIdInput = document.getElementById("user-id");
const nombreInput = document.getElementById("nombre");
const correoInput = document.getElementById("correo");
const rolInput = document.getElementById("rol");
const estadoInput = document.getElementById("estado");
const btnSubmit = document.getElementById("btn-submit");
const btnCancel = document.getElementById("btn-cancel");
const formTitle = document.getElementById("form-title");
const tableBody = document.getElementById("users-table-body");

window.addEventListener("load", obtenerUsuarios);

async function obtenerUsuarios() {
  if (!tableBody) return;

  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    pintarUsuarios(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(err);
    tableBody.innerHTML =
      '<tr><td colspan="6">Error al leer usuarios</td></tr>';
  }
}

function pintarUsuarios(usuarios) {
  tableBody.innerHTML = "";

  if (usuarios.length === 0) {
    tableBody.innerHTML =
      '<tr><td colspan="6">No hay usuarios registrados</td></tr>';
    return;
  }

  for (const u of usuarios) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${u.id ?? ""}</td>
            <td>${u.nombre ?? ""}</td>
            <td>${u.correo ?? ""}</td>
            <td>${u.rol ?? ""}</td>
            <td>${u.estado ?? ""}</td>
            <td>
                <button type="button" class="btn btn-edit" data-id="${u.id}">Editar</button>
                <button type="button" class="btn btn-delete" data-id="${u.id}">Eliminar</button>
            </td>
        `;

    tr.querySelector(".btn-edit").addEventListener("click", () =>
      editarUsuario(u.id),
    );
    tr.querySelector(".btn-delete").addEventListener("click", () =>
      borrarUsuario(u.id),
    );
    tableBody.appendChild(tr);
  }
}

userForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = userIdInput.value.trim();
  const payload = {
    nombre: nombreInput.value.trim(),
    correo: correoInput.value.trim(),
    rol: rolInput.value,
    estado: estadoInput.value,
  };

  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? "PUT" : "POST";

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  limpiarForm();
  await obtenerUsuarios();
});

async function editarUsuario(id) {
  const res = await fetch(`${API_URL}/${id}`);
  const u = await res.json();

  userIdInput.value = u.id ?? "";
  nombreInput.value = u.nombre ?? "";
  correoInput.value = u.correo ?? "";
  rolInput.value = u.rol ?? "";
  estadoInput.value = u.estado ?? "Activo";

  formTitle.textContent = `Editando Usuario (ID: ${u.id})`;
  btnSubmit.textContent = "Actualizar Usuario";
  btnCancel.style.display = "inline-block";
}

async function borrarUsuario(id) {
  if (!confirm("¿Eliminar este usuario?")) return;
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  await obtenerUsuarios();
}

btnCancel.addEventListener("click", limpiarForm);

function limpiarForm() {
  userForm.reset();
  userIdInput.value = "";
  formTitle.textContent = "Registrar / Asignar Usuario";
  btnSubmit.textContent = "Guardar Usuario";
  btnCancel.style.display = "none";
}
