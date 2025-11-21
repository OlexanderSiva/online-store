import './modules/cart.js';
import './modules/filters.js';
import './modules/modal.js';
import './modules/theme.js';

// Главный файл - базовая навигация
console.log("Магазин запущен!");

// Глобальные переменные
let products = [];

// Элементы страницы
const pages = document.querySelectorAll('.page');
const navButtons = document.querySelectorAll('.nav-btn');
const productsGrid = document.getElementById('products-grid');

// Делаем функции глобальными
window.addToCart = addToCart;
window.cart = cart;
window.renderProducts = renderProducts;
window.getCategoryName = getCategoryName; 
window.loadProducts = loadProducts; 
window.showClearCartConfirm = showClearCartConfirm;
window.clearCartAndClose = clearCartAndClose;
if (!window.themeManager) {
    window.themeManager = themeManager;
}

// Переключение между страницами
navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetPage = button.dataset.page;
        
        // Убираем активный класс у всех
        navButtons.forEach(btn => btn.classList.remove('active'));
        pages.forEach(page => page.classList.remove('active'));
        
        // Добавляем активный класс выбранным
        button.classList.add('active');
        document.getElementById(`${targetPage}-page`).classList.add('active');
        
        // Обновляем корзину при переходе на страницу корзины
        if (targetPage === 'cart') {
            cart.updateCartUI();
        }
    });
});

// Загрузка товаров
async function loadProducts() {
    try {
        console.log("Начинаем загрузку товаров...");
        
        const response = await fetch('./data/products.json');
        
        if (!response.ok) {
            throw new Error(`Ошибка загрузки: ${response.status}`);
        }
        
        products = await response.json();
        console.log("Товары загружены:", products);
        
        // Сохраняем товары в глобальную переменную ДО отрисовки
        window.products = products;
        
        // Отрисовываем товары
        renderProducts(products);
        
        // Теперь, когда данные загружены, можно применять фильтры
        if (window.productFilters && window.productFilters.applyFilters) {
            window.productFilters.applyFilters();
        }
        
    } catch (error) {
        console.error("Ошибка при загрузке товаров:", error);
        productsGrid.innerHTML = `
            <div class="error">
                <p>😕 Не удалось загрузить товары</p>
                <button onclick="loadProducts()">Попробовать снова</button>
            </div>
        `;
    }
}

// Отрисовка товаров
function renderProducts(products) {
    if (products.length === 0) {
        productsGrid.innerHTML = '<p class="empty">Товары не найдены</p>';
        // Обновляем счетчик
        const counter = document.getElementById('results-count');
        if (counter) counter.textContent = '0';
        return;
    }

    const productsHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}" data-category="${product.category}">
            <div class="product-image">📦</div>
            <h3 class="product-title">${product.title}</h3>
            <p class="product-category">Категория: ${getCategoryName(product.category)}</p>
            <p class="product-description">${product.description}</p>
            <div class="product-footer">
                <span class="product-price">${product.price} $</span>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    🛒 В корзину
                </button>
            </div>
        </div>
    `).join('');

    productsGrid.innerHTML = productsHTML;
    
    // Обновляем счетчик
    const counter = document.getElementById('results-count');
    if (counter) counter.textContent = products.length;
}

// Получаем человеко-читаемое название категории
function getCategoryName(category) {
    const categories = {
        'os': 'Операционные системы',
        'office': 'Офисные программы', 
        'design': 'Дизайн',
        'development': 'Разработка',
        'security': 'Безопасность',
        'media': 'Медиа'
    };
    return categories[category] || category;
}

// Добавление в корзину
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        cart.addProduct(product);
    }
}

// Загружаем товары при загрузке страницы
document.addEventListener('DOMContentLoaded', loadProducts);

// Функция для показа деталей товара
function showProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modalContent = `
        <div class="product-details">
            <div class="product-details-image" style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 80px; margin-bottom: 10px;">📦</div>
            </div>
            <h2 style="margin-bottom: 10px;">${product.title}</h2>
            <p style="color: #666; margin-bottom: 15px;">Категория: ${getCategoryName(product.category)}</p>
            <p style="font-size: 18px; color: #007bff; font-weight: bold; margin-bottom: 20px;">
                Цена: ${product.price} $
            </p>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px;">Описание</h4>
                <p style="margin: 0; line-height: 1.5;">${product.description}</p>
            </div>
        </div>
    `;

    const modalFooter = `
        <button onclick="addToCart(${product.id}); Modal.close('product-details');" 
                style="background: #28a745; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-size: 16px;">
            🛒 Добавить в корзину
        </button>
        <button onclick="Modal.close('product-details')" 
                style="background: #6c757d; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; margin-left: 10px;">
            Закрыть
        </button>
    `;

    Modal.open('product-details', modalContent, {
        title: 'Детали товара',
        footer: modalFooter,
        width: '500px'
    });
}

// Функция подтверждения очистки корзины
function showClearCartConfirm() {
    // Если корзина пустая - не показываем подтверждение
    if (cart.items.length === 0) {
        alert('Корзина уже пуста!');
        return;
    }

    const modalContent = `
        <div style="text-align: center; padding: 20px;">
            <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
            <h3 style="margin-bottom: 10px;">Очистить корзину?</h3>
            <p>Вы уверены, что хотите удалить все товары из корзины?</p>
            <p style="color: #666; font-size: 14px;">Будет удалено товаров: ${cart.items.length}</p>
        </div>
    `;

    const modalFooter = `
        <button onclick="clearCartAndClose()" 
                style="background: #dc3545; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer;">
            Да, очистить
        </button>
        <button onclick="Modal.close('clear-cart-confirm')" 
                style="background: #6c757d; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; margin-left: 10px;">
            Отмена
        </button>
    `;

    // ВОТ ИСПОЛЬЗОВАНИЕ API!
    Modal.open('clear-cart-confirm', modalContent, {
        title: 'Подтверждение',
        footer: modalFooter,
        width: '400px'
    });
}

// Функция для очистки корзины и закрытия модалки
function clearCartAndClose() {
    cart.clear();  // Очищаем корзину
    Modal.close('clear-cart-confirm');  // Закрываем модалку
    cart.updateCartUI();  // Обновляем интерфейс
}