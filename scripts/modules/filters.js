// Модуль для поиска, фильтрации и сортировки
class ProductFilters {
    constructor() {
        this.searchTerm = '';
        this.selectedCategory = '';
        this.sortBy = 'default';
        this.debounceTimeout = null;
        this.isInitialized = false;
        
        console.log('Фильтры инициализированы');
        this.init();
    }
    
    init() {
        // Ждем немного, чтобы DOM точно загрузился
        setTimeout(() => {
            this.bindEvents();
            this.isInitialized = true;
            console.log('Фильтры готовы к работе');
        }, 100);
    }
    
    bindEvents() {
        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('category-filter');
        const sortSelect = document.getElementById('sort-select');
        
        if (!searchInput || !categoryFilter || !sortSelect) {
            console.log('Элементы фильтров еще не загружены, повторю попытку...');
            setTimeout(() => this.bindEvents(), 100);
            return;
        }

        console.log('Найденые элементы фильтров:', { searchInput, categoryFilter, sortSelect });

        // Поиск с дебаунсом
        searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.trim().toLowerCase();
            console.log('Поиск:', this.searchTerm);
            this.debounceFilter();
        });
        
        // Фильтр по категории
        categoryFilter.addEventListener('change', (e) => {
            this.selectedCategory = e.target.value;
            console.log('Категория:', this.selectedCategory);
            this.applyFilters();
        });
        
        // Сортировка
        sortSelect.addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            console.log('Сортировка:', this.sortBy);
            this.applyFilters();
        });

        console.log('События фильтров привязаны');
    }
    
    // Дебаунс для поиска (300мс)
    debounceFilter() {
        clearTimeout(this.debounceTimeout);
        this.debounceTimeout = setTimeout(() => {
            this.applyFilters();
        }, 300);
    }
    
    // Применяем все фильтры и сортировку
    applyFilters() {
        // Проверяем, что данные загружены
        if (!window.products) {
            console.log('Товары еще не загружены, ждем...');
            setTimeout(() => this.applyFilters(), 100);
            return;
        }

        if (!window.renderProducts) {
            console.log('Функция renderProducts не найдена');
            return;
        }
        
        console.log('Применяем фильтры к', window.products.length, 'товарам');
        
        let filteredProducts = [...window.products];
        
        // Поиск по названию
        if (this.searchTerm) {
            filteredProducts = filteredProducts.filter(product => 
                product.title.toLowerCase().includes(this.searchTerm)
            );
            console.log('После поиска осталось:', filteredProducts.length);
        }
        
        // Фильтрация по категории
        if (this.selectedCategory) {
            filteredProducts = filteredProducts.filter(product => 
                product.category === this.selectedCategory
            );
            console.log('После фильтра категории осталось:', filteredProducts.length);
        }
        
        // Сортировка
        filteredProducts = this.sortProducts(filteredProducts);
        console.log('После сортировки:', filteredProducts.length);
        
        // Обновляем счетчик результатов
        this.updateResultsCount(filteredProducts.length);
        
        // Отрисовываем отфильтрованные товары
        window.renderProducts(filteredProducts);
    }
    
    // Сортировка товаров
    sortProducts(products) {
        const sorted = [...products];
        
        switch (this.sortBy) {
            case 'price-asc':
                return sorted.sort((a, b) => a.price - b.price);
            case 'price-desc':
                return sorted.sort((a, b) => b.price - a.price);
            case 'name-asc':
                return sorted.sort((a, b) => a.title.localeCompare(b.title));
            case 'name-desc':
                return sorted.sort((a, b) => b.title.localeCompare(a.title));
            default:
                return sorted;
        }
    }
    
    // Обновляем счетчик результатов
    updateResultsCount(count) {
        const counter = document.getElementById('results-count');
        if (counter) {
            counter.textContent = count;
        }
    }
    
    // Сброс всех фильтров
    resetFilters() {
        this.searchTerm = '';
        this.selectedCategory = '';
        this.sortBy = 'default';
        
        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('category-filter');
        const sortSelect = document.getElementById('sort-select');
        
        if (searchInput) searchInput.value = '';
        if (categoryFilter) categoryFilter.value = '';
        if (sortSelect) sortSelect.value = 'default';
        
        this.applyFilters();
    }
}

// Создаем глобальный экземпляр фильтров
window.productFilters = new ProductFilters();