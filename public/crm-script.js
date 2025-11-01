// Estado global de la aplicación
let knowledgeBase = {};
let currentSection = 'empresa';

// Inicializar aplicación
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initTheme();
    initNavigation();
    loadKnowledgeBase();
});

// Verificar autenticación
function checkAuth() {
    const isAuth = localStorage.getItem('crm_auth');
    if (!isAuth && !window.location.href.includes('login.html')) {
        window.location.href = 'login.html';
    }
}

// Cerrar sesión
function logout() {
    localStorage.removeItem('crm_auth');
    window.location.href = 'login.html';
}

// Inicializar navegación
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            switchSection(section);
        });
    });
}

// Cambiar de sección
function switchSection(section) {
    currentSection = section;
    
    // Actualizar navegación
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === section) {
            item.classList.add('active');
        }
    });
    
    // Actualizar contenido
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`section-${section}`).classList.add('active');
    
    // Actualizar título
    const titles = {
        'empresa': 'Información de la Empresa',
        'productos': 'Productos',
        'servicios': 'Servicios',
        'faqs': 'Preguntas Frecuentes',
        'formas_pago': 'Formas de Pago',
        'casos_uso': 'Casos de Uso',
        'equipo': 'Equipo',
        'integraciones': 'Integraciones Disponibles'
    };
    document.getElementById('section-title').textContent = titles[section];
}

// Cargar base de conocimiento
async function loadKnowledgeBase() {
    showLoading(true);
    try {
        const response = await fetch('/v1/crm/knowledge-base');
        const data = await response.json();
        
        if (data.status === 'ok') {
            knowledgeBase = data.data;
            renderAllSections();
            showSuccess('Base de conocimiento cargada correctamente');
        } else {
            showError('Error al cargar la base de conocimiento');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión con el servidor');
    } finally {
        showLoading(false);
    }
}

// Renderizar todas las secciones
function renderAllSections() {
    renderEmpresa();
    renderProductos();
    renderServicios();
    renderFaqs();
    renderFormasPago();
    renderCasosUso();
    renderEquipo();
    renderIntegraciones();
}

// Renderizar Empresa
function renderEmpresa() {
    const form = document.getElementById('form-empresa');
    const empresa = knowledgeBase.empresa || {};
    
    form.querySelector('[name="nombre"]').value = empresa.nombre || '';
    form.querySelector('[name="descripcion"]').value = empresa.descripcion || '';
    form.querySelector('[name="fundacion"]').value = empresa.fundacion || '';
    form.querySelector('[name="ubicacion"]').value = empresa.ubicacion || '';
    form.querySelector('[name="horario_atencion"]').value = empresa.horario_atencion || '';
    form.querySelector('[name="email"]').value = empresa.email || '';
    form.querySelector('[name="telefono"]').value = empresa.telefono || '';
    form.querySelector('[name="sitio_web"]').value = empresa.sitio_web || '';
}

// Renderizar Productos
function renderProductos() {
    const container = document.getElementById('productos-list');
    const productos = knowledgeBase.productos || [];
    
    container.innerHTML = productos.map((prod, index) => `
        <div class="item-card" data-index="${index}">
            <div class="item-header">
                <h4>${prod.nombre || 'Producto sin nombre'}</h4>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteItem('productos', ${index})">
                        <span class="icon">🗑️</span> Eliminar
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>ID</label>
                <input type="text" class="form-control" value="${prod.id || ''}" 
                    onchange="updateItem('productos', ${index}, 'id', this.value)">
            </div>
            <div class="form-group">
                <label>Nombre</label>
                <input type="text" class="form-control" value="${prod.nombre || ''}" 
                    onchange="updateItem('productos', ${index}, 'nombre', this.value)">
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <textarea class="form-control" rows="2" 
                    onchange="updateItem('productos', ${index}, 'descripcion', this.value)">${prod.descripcion || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Precio</label>
                <input type="text" class="form-control" value="${prod.precio || ''}" 
                    onchange="updateItem('productos', ${index}, 'precio', this.value)">
            </div>
            <div class="form-group">
                <label>Características (una por línea)</label>
                <textarea class="form-control" rows="3" 
                    onchange="updateItemArray('productos', ${index}, 'caracteristicas', this.value)">${(prod.caracteristicas || []).join('\n')}</textarea>
            </div>
            <div class="form-group">
                <label>Ideal para</label>
                <input type="text" class="form-control" value="${prod.ideal_para || ''}" 
                    onchange="updateItem('productos', ${index}, 'ideal_para', this.value)">
            </div>
        </div>
    `).join('');
}

// Renderizar Servicios
function renderServicios() {
    const container = document.getElementById('servicios-list');
    const servicios = knowledgeBase.servicios || [];
    
    container.innerHTML = servicios.map((serv, index) => `
        <div class="item-card" data-index="${index}">
            <div class="item-header">
                <h4>${serv.nombre || 'Servicio sin nombre'}</h4>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteItem('servicios', ${index})">
                        <span class="icon">🗑️</span> Eliminar
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>Nombre</label>
                <input type="text" class="form-control" value="${serv.nombre || ''}" 
                    onchange="updateItem('servicios', ${index}, 'nombre', this.value)">
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <textarea class="form-control" rows="2" 
                    onchange="updateItem('servicios', ${index}, 'descripcion', this.value)">${serv.descripcion || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Tiempo de Entrega</label>
                    <input type="text" class="form-control" value="${serv.tiempo_entrega || ''}" 
                        onchange="updateItem('servicios', ${index}, 'tiempo_entrega', this.value)">
                </div>
                <div class="form-group">
                    <label>Precio</label>
                    <input type="text" class="form-control" value="${serv.precio || serv.precio_desde || ''}" 
                        onchange="updateItem('servicios', ${index}, 'precio', this.value)">
                </div>
            </div>
            <div class="form-group">
                <label>Modalidad</label>
                <input type="text" class="form-control" value="${serv.modalidad || ''}" 
                    onchange="updateItem('servicios', ${index}, 'modalidad', this.value)">
            </div>
        </div>
    `).join('');
}

// Renderizar FAQs
function renderFaqs() {
    const container = document.getElementById('faqs-list');
    const faqs = knowledgeBase.faqs || [];
    
    container.innerHTML = faqs.map((faq, index) => `
        <div class="item-card" data-index="${index}">
            <div class="item-header">
                <h4>FAQ #${index + 1}</h4>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteItem('faqs', ${index})">
                        <span class="icon">🗑️</span> Eliminar
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>Pregunta</label>
                <input type="text" class="form-control" value="${faq.pregunta || ''}" 
                    onchange="updateItem('faqs', ${index}, 'pregunta', this.value)">
            </div>
            <div class="form-group">
                <label>Respuesta</label>
                <textarea class="form-control" rows="3" 
                    onchange="updateItem('faqs', ${index}, 'respuesta', this.value)">${faq.respuesta || ''}</textarea>
            </div>
        </div>
    `).join('');
}

// Renderizar Formas de Pago
function renderFormasPago() {
    const container = document.getElementById('formas_pago-list');
    const formas = knowledgeBase.formas_pago || [];
    
    container.innerHTML = formas.map((forma, index) => `
        <div class="item-card" data-index="${index}">
            <div class="item-header">
                <h4>${forma.metodo || 'Método de pago'}</h4>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteItem('formas_pago', ${index})">
                        <span class="icon">🗑️</span> Eliminar
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>Método</label>
                <input type="text" class="form-control" value="${forma.metodo || ''}" 
                    onchange="updateItem('formas_pago', ${index}, 'metodo', this.value)">
            </div>
            <div class="form-group">
                <label>Procesador</label>
                <input type="text" class="form-control" value="${forma.procesador || ''}" 
                    onchange="updateItem('formas_pago', ${index}, 'procesador', this.value)">
            </div>
            <div class="form-group">
                <label>Monedas (separadas por comas)</label>
                <input type="text" class="form-control" value="${(forma.monedas || []).join(', ')}" 
                    onchange="updateItemArray('formas_pago', ${index}, 'monedas', this.value, ',')">
            </div>
            <div class="form-group">
                <label>Descuento</label>
                <input type="text" class="form-control" value="${forma.descuento || ''}" 
                    onchange="updateItem('formas_pago', ${index}, 'descuento', this.value)">
            </div>
        </div>
    `).join('');
}

// Renderizar Casos de Uso
function renderCasosUso() {
    const container = document.getElementById('casos_uso-list');
    const casos = knowledgeBase.casos_uso || [];
    
    container.innerHTML = casos.map((caso, index) => `
        <div class="item-card" data-index="${index}">
            <div class="item-header">
                <h4>${caso.industria || 'Caso de uso'}</h4>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteItem('casos_uso', ${index})">
                        <span class="icon">🗑️</span> Eliminar
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>Industria</label>
                <input type="text" class="form-control" value="${caso.industria || ''}" 
                    onchange="updateItem('casos_uso', ${index}, 'industria', this.value)">
            </div>
            <div class="form-group">
                <label>Aplicación</label>
                <textarea class="form-control" rows="2" 
                    onchange="updateItem('casos_uso', ${index}, 'aplicacion', this.value)">${caso.aplicacion || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Beneficios</label>
                <textarea class="form-control" rows="2" 
                    onchange="updateItem('casos_uso', ${index}, 'beneficios', this.value)">${caso.beneficios || ''}</textarea>
            </div>
        </div>
    `).join('');
}

// Renderizar Equipo
function renderEquipo() {
    const container = document.getElementById('equipo-list');
    const equipo = knowledgeBase.equipo || [];
    
    container.innerHTML = equipo.map((miembro, index) => `
        <div class="item-card" data-index="${index}">
            <div class="item-header">
                <h4>${miembro.nombre || 'Miembro del equipo'}</h4>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteItem('equipo', ${index})">
                        <span class="icon">🗑️</span> Eliminar
                    </button>
                </div>
            </div>
            <div class="form-group">
                <label>Nombre</label>
                <input type="text" class="form-control" value="${miembro.nombre || ''}" 
                    onchange="updateItem('equipo', ${index}, 'nombre', this.value)">
            </div>
            <div class="form-group">
                <label>Cargo</label>
                <input type="text" class="form-control" value="${miembro.cargo || ''}" 
                    onchange="updateItem('equipo', ${index}, 'cargo', this.value)">
            </div>
            <div class="form-group">
                <label>Especialidad</label>
                <input type="text" class="form-control" value="${miembro.especialidad || ''}" 
                    onchange="updateItem('equipo', ${index}, 'especialidad', this.value)">
            </div>
        </div>
    `).join('');
}

// Renderizar Integraciones
function renderIntegraciones() {
    const textarea = document.getElementById('integraciones-textarea');
    const integraciones = knowledgeBase.integraciones_disponibles || [];
    textarea.value = integraciones.join('\n');
}

// Actualizar campo de un item
function updateItem(section, index, field, value) {
    if (!knowledgeBase[section]) knowledgeBase[section] = [];
    if (!knowledgeBase[section][index]) knowledgeBase[section][index] = {};
    knowledgeBase[section][index][field] = value;
}

// Actualizar campo array de un item
function updateItemArray(section, index, field, value, separator = '\n') {
    if (!knowledgeBase[section]) knowledgeBase[section] = [];
    if (!knowledgeBase[section][index]) knowledgeBase[section][index] = {};
    knowledgeBase[section][index][field] = value.split(separator)
        .map(v => v.trim())
        .filter(v => v.length > 0);
}

// Agregar nuevo item
function addItem(section) {
    if (!knowledgeBase[section]) knowledgeBase[section] = [];
    
    const templates = {
        productos: {
            id: '',
            nombre: 'Nuevo Producto',
            descripcion: '',
            precio: '',
            caracteristicas: [],
            ideal_para: ''
        },
        servicios: {
            nombre: 'Nuevo Servicio',
            descripcion: '',
            tiempo_entrega: '',
            precio: ''
        },
        faqs: {
            pregunta: '',
            respuesta: ''
        },
        formas_pago: {
            metodo: '',
            procesador: '',
            monedas: []
        },
        casos_uso: {
            industria: '',
            aplicacion: '',
            beneficios: ''
        },
        equipo: {
            nombre: '',
            cargo: '',
            especialidad: ''
        }
    };
    
    knowledgeBase[section].push(templates[section] || {});
    
    // Re-renderizar la sección
    switch(section) {
        case 'productos': renderProductos(); break;
        case 'servicios': renderServicios(); break;
        case 'faqs': renderFaqs(); break;
        case 'formas_pago': renderFormasPago(); break;
        case 'casos_uso': renderCasosUso(); break;
        case 'equipo': renderEquipo(); break;
    }
}

// Eliminar item
function deleteItem(section, index) {
    if (confirm('¿Estás seguro de eliminar este elemento?')) {
        knowledgeBase[section].splice(index, 1);
        
        // Re-renderizar la sección
        switch(section) {
            case 'productos': renderProductos(); break;
            case 'servicios': renderServicios(); break;
            case 'faqs': renderFaqs(); break;
            case 'formas_pago': renderFormasPago(); break;
            case 'casos_uso': renderCasosUso(); break;
            case 'equipo': renderEquipo(); break;
        }
        
        showSuccess('Elemento eliminado');
    }
}

// Guardar todos los cambios
async function saveAllChanges() {
    showLoading(true);
    
    // Actualizar empresa
    const empresaForm = document.getElementById('form-empresa');
    knowledgeBase.empresa = {
        nombre: empresaForm.querySelector('[name="nombre"]').value,
        descripcion: empresaForm.querySelector('[name="descripcion"]').value,
        fundacion: empresaForm.querySelector('[name="fundacion"]').value,
        ubicacion: empresaForm.querySelector('[name="ubicacion"]').value,
        horario_atencion: empresaForm.querySelector('[name="horario_atencion"]').value,
        email: empresaForm.querySelector('[name="email"]').value,
        telefono: empresaForm.querySelector('[name="telefono"]').value,
        sitio_web: empresaForm.querySelector('[name="sitio_web"]').value
    };
    
    // Actualizar integraciones
    const integracionesText = document.getElementById('integraciones-textarea').value;
    knowledgeBase.integraciones_disponibles = integracionesText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    try {
        const response = await fetch('/v1/crm/knowledge-base', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(knowledgeBase)
        });
        
        const data = await response.json();
        
        if (data.status === 'ok') {
            showSuccess('✅ Cambios guardados correctamente');
        } else {
            showError('Error al guardar los cambios');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión con el servidor');
    } finally {
        showLoading(false);
    }
}

// Recargar conocimiento en el bot
async function reloadKnowledge() {
    showLoading(true);
    try {
        const response = await fetch('/v1/ai/reload-knowledge', {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (data.status === 'ok') {
            showSuccess('🔄 Bot recargado correctamente. Ya puede responder con la nueva información.');
        } else {
            showError('Error al recargar el bot');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión con el servidor');
    } finally {
        showLoading(false);
    }
}

// Mostrar/ocultar loading
function showLoading(show) {
    const loading = document.getElementById('loading');
    loading.style.display = show ? 'flex' : 'none';
}

// Mostrar mensaje de éxito
function showSuccess(message) {
    const alert = document.getElementById('success-message');
    const text = document.getElementById('success-text');
    text.textContent = message;
    alert.style.display = 'flex';
    
    setTimeout(() => {
        alert.style.display = 'none';
    }, 5000);
}

// Mostrar mensaje de error
function showError(message) {
    const alert = document.getElementById('error-message');
    const text = document.getElementById('error-text');
    text.textContent = message;
    alert.style.display = 'flex';
    
    setTimeout(() => {
        alert.style.display = 'none';
    }, 5000);
}

// ===== Tema oscuro / claro =====
function initTheme() {
    const saved = localStorage.getItem('crm_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);

    const btn = document.getElementById('theme-toggle-btn');
    if (btn) updateThemeToggleButton(theme);
}

function toggleTheme() {
    const isDark = document.body.classList.contains('theme-dark');
    const next = isDark ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('crm_theme', next);
    updateThemeToggleButton(next);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('theme-dark');
    } else {
        document.body.classList.remove('theme-dark');
    }
}

function updateThemeToggleButton(theme) {
    const icon = document.getElementById('theme-toggle-icon');
    const text = document.getElementById('theme-toggle-text');
    if (!icon || !text) return;
    if (theme === 'dark') {
        icon.textContent = '☀️';
        text.textContent = 'Modo claro';
    } else {
        icon.textContent = '🌙';
        text.textContent = 'Modo oscuro';
    }
}
