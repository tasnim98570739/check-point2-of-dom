// Enhanced Shopping Cart JavaScript
document.addEventListener('DOMContentLoaded', function() {
    class ShoppingCart {
        constructor() {
            this.products = document.querySelectorAll('.card-body');
            this.totalElement = document.querySelector('.total');
            this.cart = [];
            this.init();
        }
        
        init() {
            this.setupEventListeners();
            this.loadSavedData();
            this.setupSearch();
            this.addAnimations();
            this.updateCartCount();
        }
        
        setupEventListeners() {
            this.products.forEach(product => {
                const plusBtn = product.querySelector('.fa-plus-circle');
                const minusBtn = product.querySelector('.fa-minus-circle');
                const trashBtn = product.querySelector('.fa-trash-alt');
                const heartBtn = product.querySelector('.fa-heart');
                
                plusBtn.addEventListener('click', () => this.handleQuantityChange(product, 1));
                minusBtn.addEventListener('click', () => this.handleQuantityChange(product, -1));
                trashBtn.addEventListener('click', () => this.removeProduct(product));
                heartBtn.addEventListener('click', () => this.toggleLike(heartBtn));
            });
            
            // Keyboard shortcuts
            document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        }
        
        handleQuantityChange(product, change) {
            const quantityElement = product.querySelector('.quantity');
            let quantity = parseInt(quantityElement.textContent) + change;
            quantity = Math.max(0, quantity);
            
            quantityElement.textContent = quantity;
            this.updateTotalPrice();
            this.updateCartData();
            this.showNotification(`Quantity updated to ${quantity}`, 'success');
        }
        
        removeProduct(product) {
            const productName = product.querySelector('.card-title').textContent;
            product.querySelector('.quantity').textContent = '0';
            this.updateTotalPrice();
            this.updateCartData();
            this.showNotification(`${productName} removed from cart`, 'warning');
        }
        
        toggleLike(heartIcon) {
            heartIcon.classList.toggle('liked');
            const productName = heartIcon.closest('.card-body').querySelector('.card-title').textContent;
            const isLiked = heartIcon.classList.contains('liked');
            
            this.saveToLocalStorage('likedProducts', { 
                ...this.getFromLocalStorage('likedProducts', {}), 
                [productName]: isLiked 
            });
            
            const message = isLiked ? 'Added to favorites' : 'Removed from favorites';
            this.showNotification(message, 'info');
        }
        
        updateTotalPrice() {
            const total = Array.from(this.products).reduce((sum, product) => {
                const quantity = parseInt(product.querySelector('.quantity').textContent);
                const price = parseInt(product.querySelector('.unit-price').textContent);
                return sum + (quantity * price);
            }, 0);
            
            this.totalElement.textContent = `${total} $`;
            this.totalElement.style.color = total > 0 ? '#28a745' : '#000';
        }
        
        updateCartData() {
            this.cart = Array.from(this.products)
                .filter(product => parseInt(product.querySelector('.quantity').textContent) > 0)
                .map(product => ({
                    name: product.querySelector('.card-title').textContent,
                    quantity: parseInt(product.querySelector('.quantity').textContent),
                    price: parseInt(product.querySelector('.unit-price').textContent),
                    total: parseInt(product.querySelector('.quantity').textContent) * parseInt(product.querySelector('.unit-price').textContent)
                }));
            
            this.saveToLocalStorage('shoppingCart', this.cart);
            this.updateCartCount();
        }
        
        updateCartCount() {
            let cartCount = document.querySelector('.cart-count');
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            
            if (!cartCount) {
                this.createCartCountElement();
                cartCount = document.querySelector('.cart-count');
            }
            
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }
        
        createCartCountElement() {
            const navbar = document.querySelector('.navbar-nav');
            const cartItem = document.createElement('li');
            cartItem.className = 'nav-item';
            cartItem.innerHTML = `
                <a class="nav-link position-relative" href="#" title="View Cart">
                    <i class="fas fa-shopping-cart"></i>
                    <span class="cart-count position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">0</span>
                </a>
            `;
            navbar.appendChild(cartItem);
            
            // Add cart view functionality
            document.querySelector('.fa-shopping-cart').closest('a').addEventListener('click', (e) => {
                e.preventDefault();
                this.showCartSummary();
            });
        }
        
        showCartSummary() {
            if (this.cart.length === 0) {
                this.showNotification('Your cart is empty', 'info');
                return;
            }
            
            const itemsList = this.cart.map(item => 
                `${item.name} (${item.quantity} x $${item.price}) = $${item.total}`
            ).join('\n');
            
            const total = this.cart.reduce((sum, item) => sum + item.total, 0);
            alert(`Cart Summary:\n\n${itemsList}\n\nTotal: $${total}`);
        }
        
        loadSavedData() {
            const savedCart = this.getFromLocalStorage('shoppingCart', []);
            const likedProducts = this.getFromLocalStorage('likedProducts', {});
            
            this.products.forEach(product => {
                const productName = product.querySelector('.card-title').textContent;
                
                // Load cart quantities
                const savedProduct = savedCart.find(item => item.name === productName);
                if (savedProduct) {
                    product.querySelector('.quantity').textContent = savedProduct.quantity;
                }
                
                // Load liked status
                const heartIcon = product.querySelector('.fa-heart');
                if (likedProducts[productName]) {
                    heartIcon.classList.add('liked');
                }
            });
            
            this.updateTotalPrice();
            this.updateCartData();
        }
        
        setupSearch() {
            const searchInput = document.querySelector('.form-control');
            const searchButton = document.querySelector('.btn-outline-success');
            
            searchButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.filterProducts(searchInput.value.toLowerCase().trim());
            });
            
            searchInput.addEventListener('input', () => {
                if (searchInput.value === '') {
                    this.showAllProducts();
                }
            });
            
            // Enter key support
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.filterProducts(searchInput.value.toLowerCase().trim());
                }
            });
        }
        
        filterProducts(searchTerm) {
            this.products.forEach(product => {
                const productName = product.querySelector('.card-title').textContent.toLowerCase();
                const productText = product.querySelector('.card-text').textContent.toLowerCase();
                const isVisible = productName.includes(searchTerm) || productText.includes(searchTerm);
                
                product.closest('.card-body').style.display = isVisible ? 'block' : 'none';
            });
        }
        
        showAllProducts() {
            this.products.forEach(product => {
                product.closest('.card-body').style.display = 'block';
            });
        }
        
        addAnimations() {
            // Button click animations
            document.querySelectorAll('i').forEach(icon => {
                icon.addEventListener('click', function() {
                    this.style.transform = 'scale(0.9)';
                    setTimeout(() => this.style.transform = 'scale(1)', 150);
                });
            });
            
            // Card hover effects
            document.querySelectorAll('.card').forEach(card => {
                card.addEventListener('mouseenter', function() {
                    this.style.transform = 'translateY(-5px)';
                    this.style.transition = 'transform 0.3s ease';
                });
                
                card.addEventListener('mouseleave', function() {
                    this.style.transform = 'translateY(0)';
                });
            });
        }
        
        handleKeyboardShortcuts(e) {
            if (e.ctrlKey && e.key === 'Delete') {
                e.preventDefault();
                this.clearCart();
            }
        }
        
        clearCart() {
            if (this.cart.length > 0 && confirm('Are you sure you want to clear all items from your cart?')) {
                this.products.forEach(product => {
                    product.querySelector('.quantity').textContent = '0';
                });
                this.updateTotalPrice();
                this.updateCartData();
                this.showNotification('Cart cleared successfully', 'success');
            }
        }
        
        showNotification(message, type = 'info') {
            // Create notification element
            const notification = document.createElement('div');
            notification.className = `alert alert-${type} position-fixed`;
            notification.style.cssText = `
                top: 20px;
                right: 20px;
                z-index: 1050;
                min-width: 250px;
            `;
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            // Remove after 3 seconds
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
        
        getFromLocalStorage(key, defaultValue) {
            try {
                return JSON.parse(localStorage.getItem(key)) || defaultValue;
            } catch {
                return defaultValue;
            }
        }
        
        saveToLocalStorage(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (error) {
                console.error('Error saving to localStorage:', error);
            }
        }
    }
    
    // Initialize the shopping cart
    new ShoppingCart();
});