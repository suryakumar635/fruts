// --- UTILITY FUNCTIONS ---

// Function to get the cart data from Local Storage
function getCart() {
    const cartString = localStorage.getItem('shoppingCart');
    return cartString ? JSON.parse(cartString) : [];
}

// Function to save the cart data to Local Storage
function saveCart(cart) {
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
    updateCartCountUI(); 
}

// Function to format a number into Indian Rupees (INR)
function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// --- CART LOGIC ---

// Function to update the cart count in the header across all pages
function updateCartCountUI() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountSpans = document.querySelectorAll('#cart-count');
    
    cartCountSpans.forEach(span => {
        span.textContent = totalItems;
    });
}

// Function to handle adding a product
function addItemToCart(id, name, price) {
    let cart = getCart();
    const itemIdString = String(id); 
    const priceFloat = parseFloat(price);

    const existingItem = cart.find(item => String(item.id) === itemIdString);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: itemIdString,
            name: name,
            price: priceFloat,
            quantity: 1
        });
    }

    saveCart(cart);
    alert(`${name} added to cart!`);
}

// --- HOME PAGE (index.html) LOGIC ---
if (document.getElementById('products-grid')) {
    const productsGrid = document.getElementById('products-grid');

    // Event listener for adding items to cart using delegation
    productsGrid.addEventListener('click', (event) => {
        if (event.target.classList.contains('add-to-cart-btn')) {
            const card = event.target.closest('.product-card');
            const id = card.getAttribute('data-id');
            const name = card.getAttribute('data-name');
            const price = card.getAttribute('data-price');
            
            addItemToCart(id, name, price);
        }
    });

    // --- BANNER SLIDER LOGIC ---
    let currentSlide = 0;
    const slidesContainer = document.querySelector('.slides-container');
    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    const prevButton = document.querySelector('.prev-slide');
    const nextButton = document.querySelector('.next-slide');
    const dotsContainer = document.querySelector('.slide-dots');

    // Create dots
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        dot.addEventListener('click', () => moveToSlide(i));
        dotsContainer.appendChild(dot);
    }
    const dots = document.querySelectorAll('.dot');

    function updateSlider() {
        slidesContainer.style.transform = `translateX(-${currentSlide * 100}%)`;
        
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSlide);
        });
    }

    function moveToSlide(index) {
        currentSlide = index;
        updateSlider();
    }

    nextButton.addEventListener('click', () => {
        currentSlide = (currentSlide + 1) % totalSlides;
        updateSlider();
    });

    prevButton.addEventListener('click', () => {
        currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
        updateSlider();
    });

    // Auto slide feature
    setInterval(() => {
        currentSlide = (currentSlide + 1) % totalSlides;
        updateSlider();
    }, 5000); 

    updateSlider(); 
}


// --- CART PAGE (cart.html) LOGIC ---
if (document.getElementById('cart-items-container')) {
    const cartContainer = document.getElementById('cart-items-container');
    const cartTotalDisplay = document.getElementById('cart-total-display');
    const emptyMessage = document.getElementById('empty-cart-message');
    const checkoutBtn = document.getElementById('checkout-btn');

    function updateCartItem(id, change) {
        let cart = getCart();
        const itemIdString = String(id); 
        const itemIndex = cart.findIndex(item => String(item.id) === itemIdString);

        if (itemIndex > -1) {
            cart[itemIndex].quantity += change;

            if (cart[itemIndex].quantity <= 0) {
                cart.splice(itemIndex, 1);
            }
            saveCart(cart);
            renderCart(); 
        }
    }

    function removeCartItem(id) {
        let cart = getCart();
        const itemIdString = String(id);
        cart = cart.filter(item => String(item.id) !== itemIdString);
        saveCart(cart);
        renderCart(); 
    }

    function renderCart() {
        const cart = getCart();
        cartContainer.innerHTML = '';
        let cartTotal = 0;

        if (cart.length === 0) {
            emptyMessage.style.display = 'block';
            checkoutBtn.disabled = true;
        } else {
            emptyMessage.style.display = 'none';
            checkoutBtn.disabled = false;

            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                cartTotal += itemTotal;

                const itemHTML = `
                    <div class="cart-item" data-id="${item.id}">
                        <div class="item-details">
                            <h4>${item.name}</h4>
                            <p class="price-inr">${formatINR(item.price)} per unit</p>
                        </div>
                        <div class="item-quantity">
                            <button class="qty-btn decrease-btn" data-id="${item.id}">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn increase-btn" data-id="${item.id}">+</button>
                        </div>
                        <p class="price-inr item-subtotal">${formatINR(itemTotal)}</p>
                        <button class="remove-btn" data-id="${item.id}">Remove</button>
                    </div>
                `;
                cartContainer.insertAdjacentHTML('beforeend', itemHTML);
            });
        }
        
        cartTotalDisplay.textContent = formatINR(cartTotal).replace('₹', ''); 
    }

    // Event listener for quantity changes and removal
    cartContainer.addEventListener('click', (event) => {
        const target = event.target;
        const itemId = target.getAttribute('data-id');

        if (target.classList.contains('increase-btn')) {
            updateCartItem(itemId, 1);
        } else if (target.classList.contains('decrease-btn')) {
            updateCartItem(itemId, -1);
        } else if (target.classList.contains('remove-btn')) {
            removeCartItem(itemId);
        }
    });

    // Checkout button logic
    checkoutBtn.addEventListener('click', () => {
        const total = document.getElementById('cart-total-display').textContent;
        alert(`Total Payable: ₹${total}. Simulating checkout... Thank you for your order!`);
        
        // Clear the cart after "checkout"
        localStorage.removeItem('shoppingCart');
        window.location.href = 'index.html'; // Redirect to home page
    });

    // Initial load for the cart page
    renderCart();
}

// Ensure the cart count is updated on every page load
document.addEventListener('DOMContentLoaded', updateCartCountUI);