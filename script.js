// ======================
// ===== DATOS INICIALES =====
let pins = { superadmin:"0000", admin:"1234", gerente:"1234", empleado:"1234", invitado:"1234" };

let users = {
    superadmin: { role:"superadmin", permissions:["todo"] },
    admin: { role:"admin", permissions:["verStock","modificarStock","crearProducto","crearCategoria"] },
    gerente: { role:"gerente", permissions:["verStock","modificarStock"] },
    empleado: { role:"empleado", permissions:["crearPedidos","verInventario"] },
    invitado: { role:"invitado", permissions:["verPedidos"] }
};

let currentRole="", currentUserLabel="-";
let categories=["Carnes","Sopas"];
let inventory = {
    chicharron:{name:"Chicharrón",category:"Carnes",price:7000,stock:20},
    canon:{name:"Cañón",category:"Carnes",price:9000,stock:20},
    pechuga:{name:"Pechuga",category:"Carnes",price:8500,stock:20},
    res:{name:"Res",category:"Carnes",price:10000,stock:20},
    mazorca:{name:"Sopa Mazorca",category:"Sopas",price:5000,stock:15},
    verduras:{name:"Sopa Verduras",category:"Sopas",price:4500,stock:15},
    frijoles:{name:"Sopa Frijoles",category:"Sopas",price:4000,stock:15},
    ajiaco:{name:"Ajiaco",category:"Sopas",price:6000,stock:10}
};
let pedidos={}, sales=[], clients=[];

// ======================
// ===== UTILIDADES =====
const uid=()=>Math.random().toString(36).slice(2,9);
const $=id=>document.getElementById(id);
const panel=()=>$("panel-contenido");

// ======================
// ===== LOGIN =====
document.addEventListener("DOMContentLoaded", ()=>{
    actualizarSelectUsuarios();
    setupLogin();
    setupModalButtons();
});

function actualizarSelectUsuarios() {
    const select = $("user-role");
    const current = select.value;
    select.innerHTML = '<option value="">Seleccione un usuario</option>';
    for (const u in users) {
        const option = document.createElement("option");
        option.value = u;
        option.textContent = u;
        select.appendChild(option);
    }
    if (current && users[current]) select.value = current;
}

function setupLogin(){
    $("login-btn").addEventListener("click", doLogin);
    $("pin").addEventListener("keydown", e => { if(e.key==="Enter") doLogin(); });
    document.querySelectorAll(".collapser").forEach(h => {
        h.addEventListener("click", ()=>document.getElementById(h.dataset.menu).classList.toggle("hidden"));
    });
    document.querySelectorAll(".menu li").forEach(li=>{
        li.addEventListener("click", ()=>{
            if(li.dataset.action==="Salir"){ doLogout(); return; }
            mostrarPanel(li.dataset.action);
        });
    });
}

// ======================
// ===== LOGIN / LOGOUT =====
function doLogin(){
    const role=$("user-role").value;
    const pin=$("pin").value;
    if(pins[role]===pin){
        currentRole=role;
        currentUserLabel=role;
        $("user-label").textContent=currentUserLabel;
        configureMenusForRole(role);
        document.querySelector(".login-screen").classList.add("hidden");
        $("main-screen").classList.remove("hidden");
        mostrarPanel("Ventas");
        $("error-msg").classList.add("hidden");
    } else $("error-msg").classList.remove("hidden");
}

function doLogout(){
    currentRole="";
    $("user-role").value="";
    $("pin").value="";
    $("user-label").textContent="-";
    document.querySelector(".login-screen").classList.remove("hidden");
    $("main-screen").classList.add("hidden");
    panel().innerHTML=`<h2>Bienvenido</h2><p>Seleccione una opción del menú.</p>`;
}

// ======================
// ===== CONFIGURAR MENÚ SEGÚN ROL =====
function configureMenusForRole(role){
    document.querySelectorAll(".menu li").forEach(li=>li.style.display="block");
    if(role==="empleado"){
        document.querySelectorAll("#menu-admin li").forEach(li=>li.style.display="none");
        document.querySelectorAll("#menu-sistema li").forEach(li=>{ if(li.textContent!=="Salir") li.style.display="none"; });
    }
    if(role==="invitado"){
        document.querySelectorAll(".menu li").forEach(li=>li.style.display="none");
        document.querySelectorAll("#menu-sistema li").forEach(li=>{ if(li.textContent==="Salir") li.style.display="block"; });
    }
}

// ======================
// ===== MOSTRAR PANEL =====
function mostrarPanel(action){
    const p=panel();
    p.innerHTML="";
    switch(action){
        case "Ventas": renderVentasPanel(p); break;
        case "Agregar cliente": renderAgregarCliente(p); break;
        case "Clientes": renderClientes(p); break;
        case "Usuarios": renderUsuarios(p); break;
        case "Inventario": renderInventario(p); break;
        case "Reportes": renderReportes(p); break;
        default: p.innerHTML=`<h2>${action}</h2><p>Sección ${action} (simulada).</p>`;
    }
}

// ======================
// ===== REPORTES =====
function renderReportes(){
    let html = "<h2>Reporte de Ventas</h2>";

    if(sales.length === 0){
        html += "<p>No hay ventas registradas.</p>";
    } else {
        html += "<ul>";
        sales.forEach(v=>{
            html += `
              <li>
                🧾 Mesa ${v.mesa} - ${v.fecha.toLocaleString()}
              </li>
            `;
        });
        html += "</ul>";
    }

    panel().innerHTML = html;
}

// ======================
// ===== VENTAS / MESAS =====
function renderVentasPanel(container){
    container.innerHTML = `<div class="ventas-grid">
        <div class="mesas">
            <h3>Mesones</h3><div id="salon" class="mesas-grid"></div>
            <h3>Salón 1</h3><div id="sala1" class="mesas-grid"></div>
            <h3>Salón 2</h3><div id="sala2" class="mesas-grid"></div>
        </div>
        <div class="side-panel">
            <h3>Inventario</h3>
            <div id="inv-mini"></div>
            <h3>Mesa actual</h3>
            <div id="mesa-actual">Ninguna seleccionada</div>
        </div>
    </div>`;

    const makeMesa = i => {
        const d = document.createElement("div");
        d.className = "mesa";
        d.textContent = `Mesa ${i}`;
        d.dataset.mesa = `Mesa ${i}`;
        if(pedidos[d.dataset.mesa]) d.classList.add("pedido");
        d.addEventListener("click", ()=> openModalForTable(d.dataset.mesa));
        return d;
    };

    $("salon").innerHTML=""; for(let i=1;i<=10;i++) $("salon").appendChild(makeMesa(i));
    $("sala1").innerHTML=""; for(let i=11;i<=14;i++) $("sala1").appendChild(makeMesa(i));
    $("sala2").innerHTML=""; for(let i=15;i<=18;i++) $("sala2").appendChild(makeMesa(i));

    renderInventoryMini();
}
function renderInventoryMini(){
    const el=$("inv-mini"); el.innerHTML="";
    for(const key in inventory){
        const p=inventory[key];
        el.innerHTML+=`<p>${p.name}: ${p.stock}</p>`;
    }
}
function cobrarMesa(mesaId){
    const pedido = pedidos[mesaId];
    if(!pedido){
        alert("No hay pedido en esta mesa");
        return;
    }

    let total = 0;
    for(const key in pedido.items){
        total += inventory[key].price * pedido.items[key];
    }

    alert(`Total a cobrar: $${total}`);

    delete pedidos[mesaId];

    const mesaDiv = document.querySelector(`.mesa[data-mesa='${mesaId}']`);
    if(mesaDiv) mesaDiv.classList.remove("pedido");

    closeModal();
    renderVentasPanel(panel());
}
function openMesa(mesaId) {
    currentMesaModal = mesaId;

    document.getElementById("modal-title").textContent = mesaId;

    renderProductsInModal(); // 🔥 AQUÍ

    openModal();
}

// ======================
// ===== CONTROL DE MESAS =====
let mesas = {};

function initMesas() {
    for (let i = 1; i <= 18; i++) {
        mesas[`Mesa ${i}`] = {
            pedidos: [],
            estado: "libre"
        };
    }
}

// ======================
// ===== MODAL PEDIDO =====
let currentMesaModal="";

function renderProductsInModal(){
    const container = $("modal-products");
    container.innerHTML = "";

    categories.forEach(cat=>{
        const fieldset = document.createElement("fieldset");
        const legend = document.createElement("legend");
        legend.textContent = cat;
        fieldset.appendChild(legend);

        Object.keys(inventory).forEach(key=>{
            const item = inventory[key];
            if(item.category !== cat) return;

            const row = document.createElement("div");
            row.className = "item-row";

            const label = document.createElement("label");
            label.textContent = `${item.name} (${item.stock})`;

            const input = document.createElement("input");
            input.type = "number";
            input.min = 0;
            input.value = 0;
            input.id = "i-" + key;

            // 🔥 VALIDACIÓN VISUAL
            if(item.stock === 0){
                row.classList.add("out-stock");
                input.disabled = true;
            } else if(item.stock <= 5){
                row.classList.add("low-stock");
            }

            row.appendChild(label);
            row.appendChild(input);
            fieldset.appendChild(row);
        });

        container.appendChild(fieldset);
    });
}
function openModalForTable(mesa){
    currentMesaModal = mesa;

    renderProductsInModal(); // 🔥 AQUÍ SE CREA LA PANTALLITA

    $("modal").classList.remove("hidden");
    $("modal").setAttribute("aria-hidden","false");
    $("modal-title").textContent = mesa;
    $("mesa-actual").textContent = mesa;

    const pedido = pedidos[mesa];
    if(pedido){
        $("m-clientes").value = pedido.clientes || 1;
        for(const key in pedido.items){
            const input = document.getElementById("i-" + key);
            if(input) input.value = pedido.items[key];
        }
    } else {
        $("m-clientes").value = 1;
        document.querySelectorAll("#modal-products input").forEach(i => i.value = 0);
    }
}
function closeModal(){
    $("modal").classList.add("hidden");
    $("modal").setAttribute("aria-hidden","true");
}
function saveOrderFromModal(){
    if(!currentMesaModal) return;

    const pedido = {
        clientes: Number($("m-clientes").value) || 1,
        items: {}
    };

    let stockInsuficiente = false;

    document.querySelectorAll("#modal-products input[type=number]").forEach(input=>{
        const key = input.id.replace("i-","");
        const cantidad = Number(input.value);

        if(cantidad > 0){
            if(cantidad > (inventory[key]?.stock || 0)){
                alert(`No hay suficiente stock de ${inventory[key].name}`);
                stockInsuficiente = true;
                return;
            }
            pedido.items[key] = cantidad;
        }
    });

    if(stockInsuficiente) return;

    // 🔻 DESCONTAR STOCK
    for(const key in pedido.items){
        inventory[key].stock -= pedido.items[key];
    }

    // 🔥🔥🔥 AQUÍ VA LO QUE PREGUNTAS 🔥🔥🔥

    pedidos[currentMesaModal] = pedido;

    // ✅ GUARDAR VENTA PARA REPORTES
    sales.push({
        mesa: currentMesaModal,
        clientes: pedido.clientes,
        items: {...pedido.items},
        fecha: new Date()
    });

    // ✅ MARCAR MESA COMO OCUPADA
    const mesaDiv = document.querySelector(
        `.mesa[data-mesa='${currentMesaModal}']`
    );
    if(mesaDiv) mesaDiv.classList.add("pedido");

    alert("Pedido guardado");
    closeModal();
    renderVentasPanel(panel());
}
function deleteOrderFromModal(){
    if(!currentMesaModal || !pedidos[currentMesaModal]) return;

    const pedido = pedidos[currentMesaModal];
    for(const key in pedido.items) inventory[key].stock += pedido.items[key];

    delete pedidos[currentMesaModal];

    const mesaDiv = document.querySelector(`.mesa[data-mesa='${currentMesaModal}']`);
    if(mesaDiv) mesaDiv.classList.remove("pedido");

    alert("Pedido eliminado!");
    closeModal();
    renderVentasPanel(panel());
}

// ======================
// ===== BOTONES MODAL =====
function setupModalButtons() {
    document.getElementById("save-order").addEventListener("click", saveOrderFromModal);
    document.getElementById("delete-order").addEventListener("click", deleteOrderFromModal);
    document.getElementById("close-modal").addEventListener("click", closeModal);

    document.getElementById("btnCobrarMesa").addEventListener("click", () => {
        cobrarMesa(currentMesaModal);
    });
}

// ======================
// ===== USUARIOS / PERMISOS =====
const permisosDisponibles = [
    {clave:"verStock", label:"Ver Stock"},
    {clave:"modificarStock", label:"Modificar Stock"},
    {clave:"crearProducto", label:"Crear Producto"},
    {clave:"crearCategoria", label:"Crear Categoría"},
    {clave:"crearPedidos", label:"Crear Pedidos"},
    {clave:"verInventario", label:"Ver Inventario"},
    {clave:"verPedidos", label:"Ver Pedidos"},
    {clave:"gestionarUsuarios", label:"Gestionar Usuarios"}
];

function renderUsuarios(container){
    container.innerHTML=`<h2>Gestión de Usuarios</h2>`;
    const tbl=document.createElement("table");
    tbl.className="table";
    tbl.innerHTML=`<tr><th>Usuario</th><th>Rol</th><th>Permisos</th><th>Acciones</th></tr>`;
    for(const u in users){
        const row=document.createElement("tr");
        let permisosTxt = users[u].permissions.map(p=>{
            const pObj = permisosDisponibles.find(x=>x.clave===p);
            return pObj ? pObj.label : p;
        }).join(", ");
        let acciones="";
        if(currentRole==="superadmin"){
            acciones=`<button onclick="editarPermisos('${u}')">Editar Permisos</button>
                      <button onclick="cambiarClaveUsuario('${u}')">Cambiar Clave</button>
                      ${u!=="superadmin"?`<button onclick="deleteUser('${u}')">Eliminar</button>`:""}`;
        }
        row.innerHTML=`<td>${u}</td><td>${users[u].role}</td><td>${permisosTxt}</td><td>${acciones}</td>`;
        tbl.appendChild(row);
    }
    container.appendChild(tbl);

    if(currentRole==="superadmin"){
        const form=document.createElement("div");
        form.innerHTML=`<h3>Agregar Usuario</h3>
        <input id="new-user" placeholder="Nombre usuario">
        <input id="new-pin" placeholder="PIN">
        <select id="new-role">
            <option value="admin">Administrador</option>
            <option value="gerente">Gerente</option>
            <option value="empleado">Empleado</option>
        </select>
        <button onclick="addUser()">Agregar</button>`;
        container.appendChild(form);
    }
}

function addUser(){
    const u=$("new-user").value.trim();
    const p=$("new-pin").value.trim();
    const r=$("new-role").value;
    if(!u || !p){ alert("Todos los campos son obligatorios"); return; }
    if(users[u]){ alert("Usuario ya existe"); return; }
    users[u] = { role:r, permissions:[] };
    pins[u] = p;
    alert("Usuario agregado correctamente");
    renderUsuarios(panel());
    actualizarSelectUsuarios();
}

function deleteUser(u){
    if(u==="superadmin"){ alert("No se puede eliminar superadmin"); return; }
    if(confirm(`Eliminar usuario ${u}?`)){
        delete users[u]; delete pins[u];
        alert("Usuario eliminado");
        renderUsuarios(panel());
    }
}

function cambiarClaveUsuario(u){
    const nueva = prompt(`Nueva clave para ${u}:`);
    if(nueva && nueva.trim()!==""){
        pins[u] = nueva.trim();
        alert(`Clave de ${u} cambiada correctamente`);
        renderUsuarios(panel());
    }
}

function editarPermisos(u){
    if(u==="superadmin"){ alert("No se pueden modificar permisos del superadmin"); return; }
    const permisosActuales = users[u].permissions;
    let html=`<h3>Editar Permisos de ${u}</h3>`;
    permisosDisponibles.forEach(p=>{
        const checked = permisosActuales.includes(p.clave)?"checked":"";
        html+=`<div><label><input type="checkbox" value="${p.clave}" ${checked}> ${p.label}</label></div>`;
    });
    html+=`<button id="save-perms">Guardar</button>`;
    const modalPerms=document.createElement("div");
    modalPerms.className="modal"; modalPerms.id="modal-perms";
    modalPerms.innerHTML=`<div class="modal-content">${html}<button onclick="document.getElementById('modal-perms').remove()">Cerrar</button></div>`;
    document.body.appendChild(modalPerms);

    document.getElementById("save-perms").addEventListener("click", ()=>{
        const checkboxes = modalPerms.querySelectorAll("input[type=checkbox]");
        users[u].permissions=[];
        checkboxes.forEach(cb=>{ if(cb.checked) users[u].permissions.push(cb.value); });
        alert("Permisos guardados");
        modalPerms.remove();
        renderUsuarios(panel());
    });
}

// ======================
// ===== CLIENTES =====
function renderClientes(container){
    container.innerHTML=`<h2>Clientes</h2>
        <div>
            <h3>Agregar / Modificar Cliente</h3>
            <input id="client-name" placeholder="Nombre cliente">
            <input id="client-phone" placeholder="Teléfono">
            <input type="hidden" id="client-index">
            <button onclick="saveClient()">Guardar Cliente</button>
        </div>
        <div>
            <h3>Lista de Clientes</h3>
            <table class="table" id="clients-table">
                <tr><th>Nombre</th><th>Teléfono</th><th>Acciones</th></tr>
            </table>
        </div>`;
    renderClientsTable();
}

function saveClient(){
    const name = $("client-name").value.trim();
    const phone = $("client-phone").value.trim();
    const index = $("client-index").value;
    if(!name || !phone){ alert("Todos los campos son obligatorios"); return; }

    if(index===""){
        clients.push({name, phone});
        alert("Cliente agregado correctamente");
    } else {
        clients[index]={name, phone};
        alert("Cliente modificado correctamente");
    }

    $("client-name").value="";
    $("client-phone").value="";
    $("client-index").value="";
    renderClientsTable();
}

function renderClientsTable(){
    const tbl=$("clients-table");
    tbl.innerHTML=`<tr><th>Nombre</th><th>Teléfono</th><th>Acciones</th></tr>`;
    clients.forEach((c,i)=>{
        const row=document.createElement("tr");
        row.innerHTML=`<td>${c.name}</td><td>${c.phone}</td>
        <td>
            <button onclick="editClient(${i})">Editar</button>
            <button onclick="deleteClient(${i})">Eliminar</button>
        </td>`;
        tbl.appendChild(row);
    });
}

function editClient(index){
    $("client-name").value = clients[index].name;
    $("client-phone").value = clients[index].phone;
    $("client-index").value = index;
}

function deleteClient(index){
    if(confirm("Eliminar cliente "+clients[index].name+"?")){
        clients.splice(index,1);
        renderClientsTable();
    }
}

// ======================
// ===== INVENTARIO =====
function renderInventario(container){
    container.innerHTML=`<h2>Inventario</h2>`;
    const tbl=document.createElement("table"); tbl.className="table";
    tbl.innerHTML=`<tr><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr>`;
    for(const key in inventory){
        const p = inventory[key];
        const row=document.createElement("tr");
        row.innerHTML=`<td>${p.name}</td><td>${p.category}</td><td>${p.price}</td><td>${p.stock}</td>
            <td>
                <button onclick="deleteProduct('${key}')">Eliminar</button>
            </td>`;
        tbl.appendChild(row);
    }
    container.appendChild(tbl);

    container.innerHTML+=`<h3>Agregar Producto</h3>
        <input id="new-prod-name" placeholder="Nombre">
        <select id="new-prod-cat">${categories.map(c=>`<option>${c}</option>`).join("")}</select>
        <input id="new-prod-price" placeholder="Precio">
        <input id="new-prod-stock" placeholder="Stock">
        <button onclick="addProduct()">Agregar</button>`;
    container.innerHTML += `
        <h3>Agregar Categoría</h3>
        <input id="new-category-name" placeholder="Nombre de la categoría">
        <button onclick="addCategoryFromUI()">Agregar Categoría</button>
`;
}

function addProduct(){
    const name = $("new-prod-name").value.trim();
    const cat = $("new-prod-cat").value;
    const price = Number($("new-prod-price").value);
    const stock = Number($("new-prod-stock").value);
    if(!name || !cat || isNaN(price) || isNaN(stock)){ alert("Datos incompletos"); return; }
    const key = uid();
    inventory[key] = {name, category:cat, price, stock};
    alert("Producto agregado");
    renderInventario(panel());
}
function addCategoryFromUI(){
    const name = $("new-category-name").value.trim();
    if(!name){
        alert("Ingrese un nombre de categoría");
        return;
    }

    if(categories.includes(name)){
        alert("La categoría ya existe");
        return;
    }

    categories.push(name);
    alert("Categoría agregada correctamente");

    renderInventario(panel());   // refresca inventario
}

function deleteProduct(key){
    if(confirm("Eliminar producto "+inventory[key].name+"?")){
        delete inventory[key];
        renderInventario(panel());
    }
}
