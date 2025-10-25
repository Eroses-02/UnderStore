document.addEventListener('DOMContentLoaded', () => {

    // --- INICIO MODIFICACIÓN: LÓGICA DEL MENÚ HAMBURGUESA ---
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
            
            // 1. Alterna la clase 'open' en el menú (CSS lo muestra/oculta)
            mainNav.classList.toggle('open');
            
            // 2. Actualiza el estado ARIA
            menuToggle.setAttribute('aria-expanded', !isExpanded);
            
            // 3. Cambia el ícono entre hamburguesa (fa-bars) y cerrar (fa-times)
            const icon = menuToggle.querySelector('i');
            if (!isExpanded) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Opcional: Cierra el menú si se hace clic en un enlace (para mejor UX en móvil)
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                // Solo si el menú está abierto 
                if(mainNav.classList.contains('open')) {
                    mainNav.classList.remove('open');
                    // Restaurar el icono y aria
                    const icon = menuToggle.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }
    // --- FIN MODIFICACIÓN: LÓGICA DEL MENÚ HAMBURGUESA ---


    // --- LÓGICA DEL CARRUSEL ---
    const carouselInner = document.querySelector('.carousel-inner');
    const prevBtn = document.querySelector('.carousel-control.prev');
    const nextBtn = document.querySelector('.carousel-control.next');
    const items = document.querySelectorAll('.carousel-item');
    let currentIndex = 0;
    const totalItems = items.length;

    function showItem(index) {
        items.forEach((item) => {
            item.classList.remove('active');
        });
        if (items[index]) {
            items[index].classList.add('active');
        }
    }

    function nextItem() {
        currentIndex = (currentIndex + 1) % totalItems;
        showItem(currentIndex);
    }

    function prevItem() {
        currentIndex = (currentIndex - 1 + totalItems) % totalItems;
        showItem(currentIndex);
    }

    if (carouselInner) {
        showItem(currentIndex);
        if (nextBtn) nextBtn.addEventListener('click', nextItem);
        if (prevBtn) prevBtn.addEventListener('click', prevItem);
        // Cambio automático solo si el carrusel existe
        setInterval(nextItem, 5000);
    }

    // --- LÓGICA DEL CARRITO DE COMPRAS ---
    
    // Simulación de "base de datos" de productos para la tienda
    const storeProducts = [
        { id: 1, name: "Remera 'Neon Echo'", price: 45000 },
        { id: 2, name: "Pantalón 'Urban'", price: 130000 },
        { id: 3, name: "Musculosa 'Rebel'", price: 51500 },
        { id: 4, name: "Campera 'Rogue'", price: 100000 },
        { id: 5, name: "Gorra 'Shadow'", price: 35000 },
        { id: 6, name: "Short 'Street'", price: 65000 },
        { id: 7, name: "Buzo 'Ghost'", price: 89000 },
        { id: 8, name: "Jogger 'Cyberpunk'", price: 110000 },
    ];
    
    // Cargar carrito desde LocalStorage o inicializar como vacío
    let cart = JSON.parse(localStorage.getItem('undergroundThreadsCart')) || [];
    
    const cartModal = document.getElementById('cartModal');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalElement = document.getElementById('cartTotal');
    const cartCountElement = document.querySelector('.cart-count');

    // Función auxiliar para formatear números como moneda local (ARS)
    const formatCurrency = (amount) => {
        // Asegura que el número se formatee sin decimales
        return amount.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    };

    // 1. Guardar el carrito en LocalStorage
    function saveCart() {
        localStorage.setItem('undergroundThreadsCart', JSON.stringify(cart));
    }

    // 2. Obtener detalles del producto
    function getProductDetails(productId) {
        return storeProducts.find(p => p.id == productId);
    }

    // 3. Renderizar (dibujar) el contenido del carrito en el modal
    function renderCart() {
        if (!cartItemsContainer || !cartTotalElement || !cartCountElement) return;

        cartItemsContainer.innerHTML = '';
        let total = 0;
        let itemCount = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty-message">El carrito está vacío. ¡Es hora de llenar tu armario!</p>';
        } else {
            cart.forEach(item => {
                const product = getProductDetails(item.id);
                if (product) {
                    const itemElement = document.createElement('div');
                    itemElement.classList.add('cart-item');
                    itemElement.innerHTML = `
                        <div class="item-info">
                            <h4>${product.name}</h4>
                            <p>${formatCurrency(product.price)} ARS c/u</p>
                        </div>
                        <div class="cart-item-actions">
                            <button class="quantity-btn decrease-quantity" data-id="${item.id}" aria-label="Disminuir cantidad">-</button>
                            <span class="item-quantity">${item.quantity}</span>
                            <button class="quantity-btn increase-quantity" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
                            <button class="remove-btn" data-id="${item.id}" aria-label="Eliminar producto">Quitar</button>
                        </div>
                    `;
                    cartItemsContainer.appendChild(itemElement);
                    total += product.price * item.quantity;
                    itemCount += item.quantity;
                }
            });
        }

        cartTotalElement.textContent = formatCurrency(total) + ' ARS';
        cartCountElement.textContent = itemCount;
        saveCart();
    }

    // 4. Agregar un producto al carrito
    function addToCart(productId) {
        const product = getProductDetails(productId);
        if (!product) return;

        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id: productId, quantity: 1 });
        }

        renderCart();

        // Animación de rebote en el contador
        cartCountElement.classList.add('bounce');
        setTimeout(() => {
            cartCountElement.classList.remove('bounce');
        }, 300);
    }

    // 5. Actualizar cantidad
    function updateQuantity(productId, change) {
        const item = cart.find(item => item.id === productId);

        if (item) {
            item.quantity += change;

            if (item.quantity <= 0) {
                removeItem(productId);
            } else {
                renderCart();
            }
        }
    }

    // 6. Eliminar producto
    function removeItem(productId) {
        cart = cart.filter(item => item.id !== productId);
        renderCart();
    }

    // Manejadores de eventos de la tienda
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.productId);
            addToCart(productId);
            
            // Animación de botón
            e.target.classList.add('clicked');
            setTimeout(() => {
                e.target.classList.remove('clicked');
            }, 300);
        });
    });

    // Manejadores de eventos del modal del carrito
    if (openCartBtn && cartModal) {
        openCartBtn.addEventListener('click', () => {
            renderCart(); // Asegura que el contenido está actualizado
            cartModal.classList.add('open');
        });

        closeCartBtn.addEventListener('click', () => {
            cartModal.classList.remove('open');
        });

        // Cierra el modal si se hace clic fuera del contenido
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) { // Asegura que solo cierra si se hace click en el fondo
                cartModal.classList.remove('open');
            }
        });
    }

    // Botones de control de cantidad (Delegación de eventos)
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (e) => {
            const target = e.target;
            const productId = parseInt(target.dataset.id);

            if (target.classList.contains('increase-quantity')) {
                updateQuantity(productId, 1);
            } else if (target.classList.contains('decrease-quantity')) {
                updateQuantity(productId, -1);
            } else if (target.classList.contains('remove-btn')) {
                removeItem(productId);
            }
        });
    }

    // Botón de Finalizar Compra
    document.querySelector('.cart-summary .btn-primary')?.addEventListener('click', () => {
        if (cart.length > 0) {
            alert('¡Gracias por tu compra! Redirigiendo a la pasarela de pago (simulación).');
            // Aquí iría la lógica de vaciar carrito y redirigir
            cart = [];
            renderCart();
            cartModal.classList.remove('open');
        } else {
            alert('Tu carrito está vacío. ¡Añade algo primero!');
        }
    });
    
    // Inicializar el contador al cargar la página
    renderCart(); 
});