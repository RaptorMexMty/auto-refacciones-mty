// main.js - Funcionalidad principal de la aplicación

class AutoRefaccionesApp {
    constructor() {
        this.db = this.initializeDB();
        this.currentUser = null;
        this.init();
    }

    initializeDB() {
        // Intentar cargar datos existentes del localStorage
        const savedDB = localStorage.getItem('autoRefaccionesDB');
        
        if (savedDB) {
            return JSON.parse(savedDB);
        }
        
        // Base de datos por defecto
        return {
            products: [
                { 
                    id: 1, 
                    name: "Amortiguador Delantero Toyota Corolla", 
                    category: "Suspensión", 
                    stock: 3, 
                    minStock: 10, 
                    price: 1250, 
                    cost: 800,
                    barcode: "123456789012",
                    image: "https://via.placeholder.com/60"
                },
                { 
                    id: 2, 
                    name: "Bujías NGK", 
                    category: "Eléctrica", 
                    stock: 5, 
                    minStock: 15, 
                    price: 180, 
                    cost: 120,
                    barcode: "234567890123",
                    image: "https://via.placeholder.com/60"
                },
                { 
                    id: 3, 
                    name: "Aceite Mobil 1 5W-30", 
                    category: "Aceites", 
                    stock: 8, 
                    minStock: 20, 
                    price: 350, 
                    cost: 250,
                    barcode: "345678901234",
                    image: "https://via.placeholder.com/60"
                },
                { 
                    id: 4, 
                    name: "Filtro de Aire", 
                    category: "Filtros", 
                    stock: 15, 
                    minStock: 10, 
                    price: 450, 
                    cost: 300,
                    barcode: "456789012345",
                    image: "https://via.placeholder.com/60"
                },
                { 
                    id: 5, 
                    name: "Pastillas de Freno", 
                    category: "Frenos", 
                    stock: 7, 
                    minStock: 12, 
                    price: 600, 
                    cost: 400,
                    barcode: "567890123456",
                    image: "https://via.placeholder.com/60"
                }
            ],
            sales: [
                { id: 158, customer: "Juan Pérez", total: 1250.00, time: "10:25 AM", date: "2023-10-15", items: [
                    { productId: 1, quantity: 1, price: 1250 }
                ]},
                { id: 157, customer: "Mostrador", total: 850.00, time: "09:45 AM", date: "2023-10-15", items: [
                    { productId: 2, quantity: 3, price: 180 },
                    { productId: 3, quantity: 1, price: 310 }
                ]},
                { id: 156, customer: "María García", total: 2150.00, time: "09:30 AM", date: "2023-10-15", items: [
                    { productId: 1, quantity: 1, price: 1250 },
                    { productId: 3, quantity: 2, price: 350 },
                    { productId: 2, quantity: 2, price: 180 }
                ]},
                { id: 155, customer: "Carlos López", total: 560.00, time: "09:15 AM", date: "2023-10-15", items: [
                    { productId: 2, quantity: 2, price: 180 },
                    { productId: 3, quantity: 1, price: 200 }
                ]}
            ],
            customers: [
                { id: 1, name: "Juan Pérez", email: "juan@email.com", phone: "8123456789", purchases: 12 },
                { id: 2, name: "María García", email: "maria@email.com", phone: "8187654321", purchases: 8 },
                { id: 3, name: "Carlos López", email: "carlos@email.com", phone: "8112345678", purchases: 5 },
                { id: 4, name: "Ana Martínez", email: "ana@email.com", phone: "8134567890", purchases: 3 },
                { id: 5, name: "Roberto Sánchez", email: "roberto@email.com", phone: "8145678901", purchases: 7 }
            ],
            users: [
                { id: 1, username: "admin", password: "password", name: "Administrador", role: "admin" },
                { id: 2, username: "vendedor", password: "password", name: "Vendedor", role: "user" }
            ],
            settings: {
                ivaPercentage: 16,
                cardFee: 5,
                lowStockAlert: true,
                companyName: "Auto Refacciones Mty",
                companyAddress: "Av. Principal 123, Monterrey, NL",
                companyPhone: "8180000000"
            },
            nextIds: {
                product: 6,
                sale: 159,
                customer: 6,
                user: 3
            }
        };
    }

    init() {
        this.saveDB();
        this.setupEventListeners();
        this.updateDashboard();
        this.checkLowStock();
        
        // Configurar Service Worker para funcionalidad offline
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        }
    }

    saveDB() {
        localStorage.setItem('autoRefaccionesDB', JSON.stringify(this.db));
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Navigation
        document.querySelectorAll('#sidebar a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleNavigation(link);
            });
        });

        // Scanner button
        document.getElementById('scan-button').addEventListener('click', () => {
            this.activateScanner();
        });

        // Activate camera button
        document.getElementById('activate-camera').addEventListener('click', () => {
            this.activateCamera();
        });

        // Manual barcode button
        document.getElementById('manual-barcode').addEventListener('click', () => {
            this.handleBarcodeInput();
        });

        // Barcode input
        document.getElementById('barcode-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleBarcodeInput();
            }
        });

        // Low stock alert toggle
        document.getElementById('low-stock-alert').addEventListener('change', (e) => {
            this.toggleLowStockAlert(e.target.checked);
        });

        // Help button
        document.getElementById('help-btn').addEventListener('click', () => {
            this.showHelp();
        });
    }

    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        const user = this.db.users.find(u => u.username === username && u.password === password);
        
        if (user) {
            this.currentUser = user;
            
            // Animación de salida
            document.querySelector('.login-container').classList.add('animate__zoomOut');
            
            setTimeout(() => {
                document.getElementById('login-screen').style.display = 'none';
                this.showNotification('success', `Bienvenido, ${user.name}`);
                this.updateDashboard();
            }, 500);
        } else {
            this.showNotification('error', 'Usuario o contraseña incorrectos');
        }
    }

    handleNavigation(link) {
        // Quitar active de todos los links
        document.querySelectorAll('#sidebar a').forEach(l => l.classList.remove('active'));
        
        // Agregar active al link clickeado
        link.classList.add('active');
        
        // Actualizar título de la sección
        const sectionName = link.querySelector('span').textContent;
        document.getElementById('section-title').textContent = sectionName;
        
        // Aquí se cargaría el contenido de la sección correspondiente
        // Por ahora solo manejamos el dashboard
        if (link.getAttribute('href') === '#dashboard') {
            this.showDashboard();
        } else if (link.getAttribute('href') === '#logout') {
            this.handleLogout();
        } else {
            this.showNotification('info', `Sección ${sectionName} en desarrollo`);
        }
    }

    handleLogout() {
        document.getElementById('login-screen').style.display = 'flex';
        document.querySelector('.login-container').classList.remove('animate__zoomOut');
        document.querySelector('.login-container').classList.add('animate__zoomIn');
        this.currentUser = null;
    }

    activateScanner() {
        this.showNotification('info', 'Activando cámara para escanear código de barras...');
        
        // En una implementación real, aquí se accedería a la cámara del dispositivo
        // Por ahora simulamos el escaneo después de un breve retraso
        setTimeout(() => {
            const randomProduct = this.db.products[Math.floor(Math.random() * this.db.products.length)];
            document.getElementById('barcode-input').value = randomProduct.barcode;
            this.handleBarcodeInput();
        }, 1500);
    }

    activateCamera() {
        this.showNotification('info', 'Activando cámara...');
        document.querySelector('.scanner-container').classList.add('camera-active');
        
        // Simular activación de cámara
        setTimeout(() => {
            const randomProduct = this.db.products[Math.floor(Math.random() * this.db.products.length)];
            this.showProductDetails(randomProduct);
        }, 2000);
    }

    handleBarcodeInput() {
        const barcode = document.getElementById('barcode-input').value;
        const product = this.db.products.find(p => p.barcode === barcode);
        
        if (product) {
            this.showProductDetails(product);
        } else {
            this.showNotification('error', 'Producto no encontrado');
            document.getElementById('scanner-result').classList.add('d-none');
        }
    }

    showProductDetails(product) {
        const resultContainer = document.getElementById('scanner-result');
        const detailsContainer = document.getElementById('scanned-product-details');
        
        detailsContainer.innerHTML = `
            <div class="product-detail-row">
                <span class="product-detail-label">Producto:</span>
                <span class="product-detail-value">${product.name}</span>
            </div>
            <div class="product-detail-row">
                <span class="product-detail-label">Categoría:</span>
                <span class="product-detail-value">${product.category}</span>
            </div>
            <div class="product-detail-row">
                <span class="product-detail-label">Precio:</span>
                <span class="product-detail-value">$${product.price.toFixed(2)}</span>
            </div>
            <div class="product-detail-row">
                <span class="product-detail-label">Existencia:</span>
                <span class="product-detail-value ${product.stock <= product.minStock ? 'text-danger' : ''}">${product.stock} unidades</span>
            </div>
            <div class="product-detail-row">
                <span class="product-detail-label">Mínimo:</span>
                <span class="product-detail-value">${product.minStock} unidades</span>
            </div>
            <div class="text-center mt-3">
                <button class="btn btn-success btn-sm me-2" id="add-to-cart">Agregar al carrito</button>
                <button class="btn btn-info btn-sm" id="view-details">Ver detalles</button>
            </div>
        `;
        
        resultContainer.classList.remove('d-none');
        
        // Agregar event listeners a los botones
        document.getElementById('add-to-cart').addEventListener('click', () => {
            this.showNotification('success', `${product.name} agregado al carrito`);
        });
        
        document.getElementById('view-details').addEventListener('click', () => {
            this.showNotification('info', `Mostrando detalles de ${product.name}`);
        });
    }

    toggleLowStockAlert(active) {
        this.db.settings.lowStockAlert = active;
        this.saveDB();
        
        if (active) {
            this.showNotification('success', 'Alertas de inventario bajo activadas');
            this.checkLowStock();
        } else {
            this.showNotification('warning', 'Alertas de inventario bajo desactivadas');
        }
    }

    checkLowStock() {
        if (!this.db.settings.lowStockAlert) return;
        
        const lowStockProducts = this.db.products.filter(p => p.stock <= p.minStock);
        
        if (lowStockProducts.length > 0) {
            const productNames = lowStockProducts.map(p => p.name).join(', ');
            this.showNotification('warning', `Productos con stock bajo: ${productNames}`);
        }
    }

    updateDashboard() {
        // Actualizar métricas del dashboard
        const today = new Date().toISOString().split('T')[0];
        const todaySales = this.db.sales.filter(sale => sale.date === today);
        const totalSales = todaySales.reduce((sum, sale) => sum + sale.total, 0);
        
        // Calcular ganancias del mes (simulado)
        const monthProfit = this.db.sales.reduce((sum, sale) => sum + (sale.total * 0.3), 0);
        
        // Actualizar DOM
        document.getElementById('sales-today').textContent = `$${totalSales.toFixed(2)}`;
        document.getElementById('transactions-today').textContent = `${todaySales.length} transacciones`;
        document.getElementById('total-products').textContent = this.db.products.length.toLocaleString();
        document.getElementById('total-customers').textContent = this.db.customers.length.toLocaleString();
        document.getElementById('month-profit').textContent = `$${monthProfit.toFixed(2)}`;
        
        // Contar productos con stock bajo
        const lowStockCount = this.db.products.filter(p => p.stock <= p.minStock).length;
        document.getElementById('low-stock-count').textContent = `${lowStockCount} bajos en inventario`;
        
        // Contar clientes nuevos este mes (simulado)
        const newCustomers = Math.floor(Math.random() * 10) + 1;
        document.getElementById('new-customers').textContent = `+${newCustomers} este mes`;
        
        // Actualizar tabla de productos con stock bajo
        this.updateLowStockTable();
        
        // Actualizar tabla de ventas recientes
        this.updateRecentSales();
    }

    updateLowStockTable() {
        const lowStockProducts = this.db.products.filter(p => p.stock <= p.minStock);
        const tableBody = document.getElementById('low-stock-products');
        
        tableBody.innerHTML = '';
        
        lowStockProducts.forEach(product => {
            const row = document.createElement('tr');
            
            // Determinar clase de badge según el nivel de stock
            let badgeClass = 'bg-warning';
            if (product.stock < product.minStock / 2) {
                badgeClass = 'bg-danger';
            }
            
            row.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <img src="${product.image}" class="product-img me-2">
                        <div>${product.name}</div>
                    </div>
                </td>
                <td>${product.category}</td>
                <td><span class="badge ${badgeClass}">${product.stock}</span></td>
                <td>${product.minStock}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary restock-btn" data-id="${product.id}">Surtir</button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Agregar event listeners a los botones de surtir
        document.querySelectorAll('.restock-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.getAttribute('data-id'));
                this.restockProduct(productId);
            });
        });
    }

    updateRecentSales() {
        const tableBody = document.getElementById('recent-sales');
        const recentSales = this.db.sales.slice(0, 5); // Últimas 5 ventas
        
        tableBody.innerHTML = '';
        
        recentSales.forEach(sale => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${sale.id.toString().padStart(5, '0')}</td>
                <td>${sale.customer}</td>
                <td>$${sale.total.toFixed(2)}</td>
                <td>${sale.time}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    restockProduct(productId) {
        const product = this.db.products.find(p => p.id === productId);
        if (product) {
            // Simular surtido de producto
            product.stock += 20;
            this.saveDB();
            this.showNotification('success', `Se surtieron 20 unidades de ${product.name}`);
            this.updateDashboard();
        }
    }

    showHelp() {
        this.showNotification('info', 'Para asistencia, contacta al soporte técnico: soporte@autorefaccionesmty.com');
    }

    showNotification(type, message) {
        const notification = document.getElementById('success-notification');
        notification.className = `notification ${type}`;
        
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';
        if (type === 'warning') icon = 'exclamation-triangle';
        
        notification.innerHTML = `<i class="fas fa-${icon} me-2"></i> ${message}`;
        notification.classList.add('show');
        
        // Ocultar notificación después de 3 segundos
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // Métodos para gestionar productos
    addProduct(product) {
        product.id = this.db.nextIds.product++;
        this.db.products.push(product);
        this.saveDB();
        this.showNotification('success', 'Producto agregado correctamente');
        this.updateDashboard();
    }

    updateProduct(id, updates) {
        const index = this.db.products.findIndex(p => p.id === id);
        if (index !== -1) {
            this.db.products[index] = {...this.db.products[index], ...updates};
            this.saveDB();
            this.showNotification('success', 'Producto actualizado correctamente');
            this.updateDashboard();
        }
    }

    deleteProduct(id) {
        this.db.products = this.db.products.filter(p => p.id !== id);
        this.saveDB();
        this.showNotification('success', 'Producto eliminado correctamente');
        this.updateDashboard();
    }

    // Métodos para gestionar ventas
    addSale(sale) {
        sale.id = this.db.nextIds.sale++;
        sale.date = new Date().toISOString().split('T')[0];
        sale.time = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
        
        // Actualizar stock de productos
        sale.items.forEach(item => {
            const product = this.db.products.find(p => p.id === item.productId);
            if (product) {
                product.stock -= item.quantity;
            }
        });
        
        this.db.sales.unshift(sale); // Agregar al inicio del array
        this.saveDB();
        this.showNotification('success', 'Venta registrada correctamente');
        
        // Actualizar dashboard
        this.updateDashboard();
        
        // Verificar stock bajo después de la venta
        this.checkLowStock();
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AutoRefaccionesApp();
    
    // Configurar fecha actual
    const now = new Date();
    document.getElementById('current-date').textContent = now.toLocaleDateString('es-MX', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
});