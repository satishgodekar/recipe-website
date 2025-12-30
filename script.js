// Application State
let cart = [];
let currentFilter = 'all';
let currentRecipeId = null;

// Image fallback function
function handleImageError(img) {
    console.log("Image failed to load:", img.src);
    ss
    // Set a default image based on category
    const category = img.getAttribute('data-category') || 'vegetarian';
    let fallbackUrl = '';

    switch (category) {
        case 'vegetarian':
            fallbackUrl = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80';
            break;
        case 'non-vegetarian':
            fallbackUrl = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80';
            break;
        case 'desserts':
            fallbackUrl = 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80';
            break;

        default:
            fallbackUrl = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80';
    }

    img.src = fallbackUrl;
    img.alt = `Indian ${category} food`;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    console.log("Initializing Spice Haven with", recipes.length, "recipes");
    renderRecipes();
    updateCart();
    setupEventListeners();
    showNotification('Welcome to Spice Haven! 🍛', 'info');
});

// Render recipes based on current filter
function renderRecipes() {
    const recipesContainer = document.getElementById('recipesContainer');
    if (!recipesContainer) {
        console.error("Recipes container not found!");
        return;
    }

    recipesContainer.innerHTML = '';

    const filteredRecipes = currentFilter === 'all'
        ? recipes
        : recipes.filter(recipe => recipe.category === currentFilter);

    console.log(`Rendering ${filteredRecipes.length} recipes for filter: ${currentFilter}`);

    if (filteredRecipes.length === 0) {
        recipesContainer.innerHTML = `
            <div class="empty-cart" style="grid-column: 1/-1; text-align: center;">
                <i class="fas fa-utensils"></i>
                <p>No recipes found in this category. Please try another filter.</p>
            </div>
        `;
        return;
    }

    filteredRecipes.forEach(recipe => {
        const recipeCard = document.createElement('div');
        recipeCard.className = 'recipe-card';

        const badgeColor = getCategoryColor(recipe.category);

        recipeCard.innerHTML = `
            <div class="recipe-badge" style="background: ${badgeColor}">${formatCategory(recipe.category)}</div>
            <img src="${recipe.image}" alt="${recipe.name}" 
                 class="recipe-img" 
                 data-category="${recipe.category}" 
                 loading="lazy"
                 onerror="handleImageError(this)">
            <div class="recipe-content">
                <h3 class="recipe-title">${recipe.name}</h3>
                <p class="recipe-desc">${recipe.description}</p>
                <div class="recipe-meta">
                    <span><i class="fas fa-clock"></i> ${recipe.time}</span>
                    <span><i class="fas fa-star" style="color: #f39c12;"></i> ${recipe.popularity}/5</span>
                </div>
                <div class="recipe-price">₹${recipe.price}</div>
                <div class="recipe-footer">
                    <button class="btn btn-outline view-recipe" data-id="${recipe.id}">View Recipe</button>
                    <button class="btn btn-primary add-to-cart" data-id="${recipe.id}">Add to Cart</button>
                </div>
            </div>
        `;

        recipesContainer.appendChild(recipeCard);
    });
}

// Format category for display
function formatCategory(category) {
    const formatted = {
        'vegetarian': 'Veg',
        'non-vegetarian': 'Non-Veg',
        'desserts': 'Dessert'

    };
    return formatted[category] || category;
}

// Get category color
function getCategoryColor(category) {
    const colors = {
        'vegetarian': '#27ae60',
        'non-vegetarian': '#c0392b',


    };
    return colors[category] || '#3498db';
}

// Update cart display
function updateCart() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (!cartCount || !cartItems || !cartTotal) {
        console.error("Cart elements not found!");
        return;
    }

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'flex' : 'none';

    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <p>Add some delicious recipes to get started!</p>
            </div>
        `;
        cartTotal.textContent = '₹0';
        return;
    }

    let itemsHTML = '';
    let total = 0;

    cart.forEach(item => {
        const recipe = recipes.find(r => r.id === item.id);
        if (!recipe) return;

        const itemTotal = recipe.price * item.quantity;
        total += itemTotal;

        itemsHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${recipe.name}</h4>
                    <div class="cart-item-price">₹${recipe.price} × ${item.quantity}</div>
                    <div style="color: var(--primary); font-weight: bold;">₹${itemTotal}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}" title="Remove item"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });

    cartItems.innerHTML = itemsHTML;
    cartTotal.textContent = `₹${total}`;

    // Add event listeners to cart buttons
    document.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            updateQuantity(id, -1);
        });
    });

    document.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            updateQuantity(id, 1);
        });
    });

    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('.remove-item').getAttribute('data-id'));
            removeFromCart(id);
        });
    });
}

// Add item to cart
function addToCart(recipeId) {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) {
        console.error("Recipe not found:", recipeId);
        return;
    }

    const existingItem = cart.find(item => item.id === recipeId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: recipe.id,
            quantity: 1
        });
    }

    updateCart();
    showNotification(`Added ${recipe.name} to cart! 🛒`, 'success');

    // Add animation to cart icon
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartIcon.style.transform = 'scale(1)';
        }, 300);
    }

    // Open cart sidebar if it's closed
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar && !cartSidebar.classList.contains('active')) {
        cartSidebar.classList.add('active');
    }
}

// Update item quantity
function updateQuantity(recipeId, change) {
    const itemIndex = cart.findIndex(item => item.id === recipeId);

    if (itemIndex !== -1) {
        const recipe = recipes.find(r => r.id === recipeId);
        cart[itemIndex].quantity += change;

        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
            showNotification(`${recipe.name} removed from cart`, 'info');
        } else {
            showNotification(`Updated ${recipe.name} quantity to ${cart[itemIndex].quantity}`, 'info');
        }

        updateCart();
    }
}

// Remove item from cart
function removeFromCart(recipeId) {
    const itemIndex = cart.findIndex(item => item.id === recipeId);

    if (itemIndex !== -1) {
        const recipe = recipes.find(r => r.id === recipeId);
        cart.splice(itemIndex, 1);
        updateCart();
        showNotification(`${recipe.name} removed from cart`, 'info');
    }
}

// Clear entire cart
function clearCart() {
    if (cart.length === 0) {
        showNotification('Cart is already empty!', 'info');
        return;
    }

    if (confirm('Are you sure you want to clear your cart?')) {
        cart = [];
        updateCart();
        showNotification('Cart cleared successfully!', 'success');

        // Close cart sidebar
        const cartSidebar = document.getElementById('cartSidebar');
        if (cartSidebar) {
            cartSidebar.classList.remove('active');
        }
    }
}

// Open recipe modal
function openRecipeModal(recipeId) {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) {
        console.error("Recipe not found for modal:", recipeId);
        return;
    }

    currentRecipeId = recipeId;

    const modalTitle = document.getElementById('modalTitle');
    const modalImage = document.getElementById('modalImage');
    const modalPrice = document.getElementById('modalPrice');
    const modalTime = document.getElementById('modalTime');
    const modalDifficulty = document.getElementById('modalDifficulty');
    const modalServings = document.getElementById('modalServings');
    const modalIngredients = document.getElementById('modalIngredients');
    const modalInstructions = document.getElementById('modalInstructions');
    const modalOverlay = document.getElementById('modalOverlay');

    if (!modalTitle || !modalOverlay) {
        console.error("Modal elements not found!");
        return;
    }

    modalTitle.textContent = recipe.name;
    modalImage.src = recipe.image;
    modalImage.alt = recipe.name;

    // Add error handling for modal image
    modalImage.onerror = function () {
        console.log("Modal image failed to load:", this.src);
        const fallback = getCategoryColor(recipe.category) === '#27ae60'
            ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80'
            : 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80';
        this.src = fallback;
    };

    modalPrice.textContent = `₹${recipe.price}`;
    modalTime.textContent = recipe.time;
    modalDifficulty.textContent = recipe.difficulty;
    modalServings.textContent = recipe.servings;

    // Set ingredients
    modalIngredients.innerHTML = `
        <ul>
            ${recipe.ingredients.map(ing => `<li>${ing}</li>`).join('')}
        </ul>
    `;

    // Set instructions with line breaks
    modalInstructions.innerHTML = recipe.instructions
        .split('\n')
        .map(step => `<p>${step}</p>`)
        .join('');

    modalOverlay.classList.add('active');

    // Log modal open
    console.log(`Opened modal for: ${recipe.name}`);
}

// Show notification
function showNotification(message, type = 'info') {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(el => el.remove());

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;

    // Set background color based on type
    const bgColor = {
        'success': '#27ae60',
        'info': '#3498db',
        'warning': '#f39c12',
        'error': '#e74c3c'
    }[type] || '#3498db';

    notification.style.backgroundColor = bgColor;

    // Add icon based on type
    const icons = {
        'success': '✅',
        'info': 'ℹ️',
        'warning': '⚠️',
        'error': '❌'
    };

    notification.innerHTML = `${icons[type] || ''} ${message}`;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Setup event listeners
function setupEventListeners() {
    console.log("Setting up event listeners...");

    // Cart toggle
    const cartToggle = document.getElementById('cartToggle');
    const closeCart = document.getElementById('closeCart');
    const cartSidebar = document.getElementById('cartSidebar');

    if (cartToggle) {
        cartToggle.addEventListener('click', () => {
            if (cartSidebar) {
                cartSidebar.classList.add('active');
                console.log("Cart sidebar opened");
            }
        });
    }

    if (closeCart && cartSidebar) {
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            console.log("Cart sidebar closed");
        });
    }

    // Close modal
    const closeModal = document.getElementById('closeModal');
    const modalOverlay = document.getElementById('modalOverlay');

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            if (modalOverlay) {
                modalOverlay.classList.remove('active');
                console.log("Modal closed");
            }
        });
    }

    // Close modal when clicking outside
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove('active');
                console.log("Modal closed by clicking outside");
            }
        });
    }

    // Recipe container event delegation
    const recipesContainer = document.getElementById('recipesContainer');
    if (recipesContainer) {
        recipesContainer.addEventListener('click', (e) => {
            // Handle view recipe button
            if (e.target.classList.contains('view-recipe')) {
                const recipeId = parseInt(e.target.getAttribute('data-id'));
                console.log("View recipe clicked:", recipeId);
                openRecipeModal(recipeId);
            }

            // Handle add to cart button
            if (e.target.classList.contains('add-to-cart')) {
                const recipeId = parseInt(e.target.getAttribute('data-id'));
                console.log("Add to cart clicked:", recipeId);
                addToCart(recipeId);
            }

            // Handle clicks on button children (icons, etc.)
            const viewBtn = e.target.closest('.view-recipe');
            if (viewBtn) {
                const recipeId = parseInt(viewBtn.getAttribute('data-id'));
                console.log("View recipe (closest) clicked:", recipeId);
                openRecipeModal(recipeId);
            }

            const cartBtn = e.target.closest('.add-to-cart');
            if (cartBtn) {
                const recipeId = parseInt(cartBtn.getAttribute('data-id'));
                console.log("Add to cart (closest) clicked:", recipeId);
                addToCart(recipeId);
            }
        });
    }

    // Modal add to cart
    const modalAddToCart = document.getElementById('modalAddToCart');
    if (modalAddToCart) {
        modalAddToCart.addEventListener('click', () => {
            if (currentRecipeId) {
                console.log("Modal add to cart clicked:", currentRecipeId);
                addToCart(currentRecipeId);
                if (modalOverlay) {
                    modalOverlay.classList.remove('active');
                }
            }
        });
    }

    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update filter and re-render
            currentFilter = btn.getAttribute('data-filter');
            console.log("Filter changed to:", currentFilter);
            renderRecipes();

            // Scroll to recipes section
            const recipesSection = document.getElementById('recipes');
            if (recipesSection) {
                recipesSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Category cards
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            console.log("Category card clicked:", category);

            // Update active filter button
            filterBtns.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-filter') === category) {
                    btn.classList.add('active');
                }
            });

            // Update filter and re-render
            currentFilter = category;
            renderRecipes();

            // Scroll to recipes section
            const recipesSection = document.getElementById('recipes');
            if (recipesSection) {
                recipesSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Checkout button
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showNotification('Your cart is empty! Add items to checkout.', 'warning');
                return;
            }

            openCheckoutModal();
        });
    }

    // Checkout Modal Logic
    const checkoutModal = document.getElementById('checkoutModal');
    const closeCheckoutModal = document.getElementById('closeCheckoutModal');
    const checkoutForm = document.getElementById('checkoutForm');

    if (closeCheckoutModal) {
        closeCheckoutModal.addEventListener('click', () => {
            if (checkoutModal) checkoutModal.classList.remove('active');
        });
    }

    // Close checkout modal when clicking outside
    if (checkoutModal) {
        checkoutModal.addEventListener('click', (e) => {
            if (e.target === checkoutModal) {
                checkoutModal.classList.remove('active');
            }
        });
    }

    // Cancel Checkout Button
    const cancelCheckoutBtn = document.getElementById('cancelCheckout');
    if (cancelCheckoutBtn) {
        cancelCheckoutBtn.addEventListener('click', () => {
            if (checkoutModal) checkoutModal.classList.remove('active');
        });
    }

    // Handle Checkout Form Submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('userName').value;
            const address = document.getElementById('userAddress').value;
            const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

            if (!name || !address) {
                showNotification('Please fill in all details', 'warning');
                return;
            }

            // Calculate total
            const total = cart.reduce((sum, item) => {
                const recipe = recipes.find(r => r.id === item.id);
                return recipe ? sum + (recipe.price * item.quantity) : sum;
            }, 0);

            // Process order
            console.log("Order Placed:", {
                user: name,
                address: address,
                payment: paymentMethod,
                amount: total,
                items: cart
            });

            showNotification(`Order placed successfully! Thank you, ${name}!`, 'success');

            // Clear cart and close modal
            cart = [];
            updateCart();

            if (checkoutModal) checkoutModal.classList.remove('active');
            const cartSidebar = document.getElementById('cartSidebar');
            if (cartSidebar) cartSidebar.classList.remove('active');

            // Reset form
            checkoutForm.reset();
        });
    }

    // Function to open checkout modal
    function openCheckoutModal() {
        const checkoutModal = document.getElementById('checkoutModal');
        const checkoutTotal = document.getElementById('checkoutTotal');

        if (!checkoutModal || !checkoutTotal) return;

        const total = cart.reduce((sum, item) => {
            const recipe = recipes.find(r => r.id === item.id);
            return recipe ? sum + (recipe.price * item.quantity) : sum;
        }, 0);

        checkoutTotal.textContent = `₹${total}`;
        checkoutModal.classList.add('active');
    }

    // Clear cart button

    // Clear cart button
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }

    // Explore button
    const exploreBtn = document.getElementById('exploreBtn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            const recipesSection = document.getElementById('recipes');
            if (recipesSection) {
                recipesSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                console.log("Explore recipes clicked");
            }
        });
    }

    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            if (emailInput) {
                const email = emailInput.value.trim();
                if (email) {
                    if (validateEmail(email)) {
                        showNotification(`Thank you for subscribing with ${email}!`, 'success');
                        console.log("Newsletter subscription:", email);
                        newsletterForm.reset();
                    } else {
                        showNotification('Please enter a valid email address', 'error');
                    }
                } else {
                    showNotification('Please enter your email address', 'warning');
                }
            }
        });
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('.nav-link').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            const targetElement = document.getElementById(sectionId);
            if (targetElement) {
                console.log("Navigation clicked:", sectionId);
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Close cart when clicking outside (on mobile)
    document.addEventListener('click', (e) => {
        if (cartSidebar && cartSidebar.classList.contains('active') &&
            !cartSidebar.contains(e.target) &&
            cartToggle && !cartToggle.contains(e.target)) {
            cartSidebar.classList.remove('active');
            console.log("Cart closed by clicking outside");
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Close modal with Escape key
        if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
            modalOverlay.classList.remove('active');
            console.log("Modal closed with Escape key");
        }

        // Close cart with Escape key
        if (e.key === 'Escape' && cartSidebar && cartSidebar.classList.contains('active')) {
            cartSidebar.classList.remove('active');
            console.log("Cart closed with Escape key");
        }
    });

    console.log("Event listeners setup complete!");
}

// Email validation helper
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Make handleImageError available globally
window.handleImageError = handleImageError;

// Log application state for debugging
console.log("Spice Haven application script loaded successfully!");
console.log("Total recipes:", recipes.length);