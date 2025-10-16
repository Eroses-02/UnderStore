document.addEventListener('DOMContentLoaded', () => {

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

    // 5. Actualizar la cantidad de un producto
    function updateQuantity(productId, change) {
        const itemIndex = cart.findIndex(item => item.id === productId);

        if (itemIndex > -1) {
            cart[itemIndex].quantity += change;

            if (cart[itemIndex].quantity <= 0) {
                // Eliminar el producto si la cantidad es cero o menor
                cart.splice(itemIndex, 1);
            }
        }
        renderCart();
    }

    // 6. Eliminar completamente un producto (botón "Quitar")
    function removeItem(productId) {
        cart = cart.filter(item => item.id !== productId);
        renderCart();
    }


    // --- EVENT LISTENERS ---

    // Botones de "Añadir al Carrito" en toda la web
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(button.dataset.productId);
            
            // Animación de feedback visual
            button.classList.add('clicked');
            setTimeout(() => {
                button.classList.remove('clicked');
            }, 500);

            addToCart(productId);
        });
    });

    // Abrir y Cerrar Modal
    if (openCartBtn && cartModal) {
        openCartBtn.addEventListener('click', () => {
            cartModal.classList.add('open');
            renderCart(); // Asegura que se renderice al abrir
        });
        closeCartBtn.addEventListener('click', () => {
            cartModal.classList.remove('open');
        });
        // Cerrar modal al hacer clic fuera del contenido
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
    
    // Inicializar el carrito al cargar la página
    renderCart();
});