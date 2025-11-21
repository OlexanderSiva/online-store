
// Модуль корзины
class Cart {
    constructor() {
        this.key = 'store-cart';
        this.items = this.loadCart();
        
    }

    // Загружаем корзину из localStorage
    loadCart() {
        try {
            const saved = localStorage.getItem(this.key);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Ошибка загрузки корзины:', error);
            return [];
        }
    }

    // Сохраняем корзину в localStorage
    saveCart() {
        try {
            localStorage.setItem(this.key, JSON.stringify(this.items));
            this.updateCartUI();
        } catch (error) {
            console.error('Ошибка сохранения корзины:', error);
        }
    
    }

//КОрзина очищена 
    clear() {
    this.items = [];
    this.saveCart();
    console.log('Корзина очищена');
    }

    // Добавляем товар в корзину
    addProduct(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                ...product,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.showAddNotification(product.title);
    }

    // Удаляем товар из корзины
    removeProduct(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
    }

    // Изменяем количество
    updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            this.removeProduct(productId);
            return;
        }

        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
        }
    }

    // Считаем общую сумму
    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Считаем общее количество товаров
    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Показываем уведомление о добавлении
    showAddNotification(productName) {
        // Создаем временное уведомление
        const notification = document.createElement('div');
        notification.className = 'add-notification';
        notification.textContent = `✅ ${productName} добавлен в корзину`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Удаляем через 3 секунды
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Обновляем интерфейс корзины
    updateCartUI() {
        this.updateCartPage();
        this.updateCartCounter();
    }

    // Обновляем страницу корзины
    updateCartPage() {
        const cartItems = document.getElementById('cart-items');
        const totalPrice = document.getElementById('total-price');
        
        if (!cartItems) return;

        if (this.items.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
            if (totalPrice) totalPrice.textContent = '0';
            return;
        }

        cartItems.innerHTML = this.items.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-info">
                    <div class="cart-item-image">📦</div>
                    <div class="cart-item-details">
                        <h4>${item.title}</h4>
                        <p class="cart-item-price">${item.price} $ × ${item.quantity} = ${item.price * item.quantity} $</p>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn minus" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn plus" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    <button class="remove-btn" onclick="cart.removeProduct(${item.id})">🗑️</button>
                </div>
            </div>
        `).join('');

        if (totalPrice) {
            totalPrice.textContent = this.getTotalPrice();
        }
    }

    // Обновляем счетчик в шапке
    updateCartCounter() {
        // Создадим или обновим счетчик в навигации
        let counter = document.querySelector('.cart-counter');
        const totalItems = this.getTotalItems();
        
        if (!counter && totalItems > 0) {
            counter = document.createElement('span');
            counter.className = 'cart-counter';
            counter.style.cssText = `
                background: #dc3545;
                color: white;
                border-radius: 50%;
                padding: 2px 6px;
                font-size: 12px;
                margin-left: 5px;
            `;
            
            const cartButton = document.querySelector('[data-page="cart"]');
            if (cartButton) {
                cartButton.appendChild(counter);
            }
        }
        
        if (counter) {
            counter.textContent = totalItems;
            if (totalItems === 0) {
                counter.remove();
            }
        }
    }
}

// Создаем глобальный экземпляр корзины
window.cart = new Cart();

// Делаем Cart глобально доступным
window.Cart = Cart;