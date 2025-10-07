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
    // Esto permite que el carrito sepa el precio y nombre de los productos añadidos.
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
        return amount.toLocaleString('es-AR', { minimumFractionDigits: 0 });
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
        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = '';
        let total = 0;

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
                            <p>${item.quantity} x ${formatCurrency(product.price)} ARS</p>
                        </div>
                        <button class="remove-btn" data-id="${item.id}">Quitar</button>
                    `;
                    cartItemsContainer.appendChild(itemElement);
                    total += product.price * item.quantity;
                }
            });
        }
        
        cartTotalElement.textContent = formatCurrency(total) + ' ARS';
        cartCountElement.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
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

    // 5. Remover un producto (una unidad)
    function removeFromCart(productId) {
        const itemIndex = cart.findIndex(item => item.id === productId);

        if (itemIndex > -1) {
            if (cart[itemIndex].quantity > 1) {
                // Si hay más de uno, reduce la cantidad
                cart[itemIndex].quantity -= 1;
            } else {
                // Si solo queda uno, lo elimina del array
                cart.splice(itemIndex, 1);
            }
        }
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

    // Botón Quitar del carrito (Delegación de eventos)
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-btn')) {
                const productId = parseInt(e.target.dataset.id);
                removeFromCart(productId);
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