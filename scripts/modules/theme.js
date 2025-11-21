// Модуль управления темами
class ThemeManager {
    constructor() {
        this.currentTheme = this.getSavedTheme() || 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.bindEvents();
    }

    bindEvents() {
        const themeSwitcher = document.getElementById('theme-switcher');
        if (themeSwitcher) {
            themeSwitcher.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    // Получаем сохраненную тему из localStorage
    getSavedTheme() {
        return localStorage.getItem('theme');
    }

    // Сохраняем тему в localStorage
    saveTheme(theme) {
        localStorage.setItem('theme', theme);
    }

    // Применяем тему
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        this.saveTheme(theme);
        this.updateThemeSwitcher();
    }

    // Переключаем тему
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
    }

    // Обновляем внешний вид переключателя
    updateThemeSwitcher() {
        const themeSwitcher = document.getElementById('theme-switcher');
        const themeIcon = themeSwitcher?.querySelector('.theme-icon');
        const themeText = themeSwitcher?.querySelector('.theme-text');

        if (themeSwitcher && themeIcon && themeText) {
            if (this.currentTheme === 'dark') {
                themeIcon.textContent = '☀️';
                themeText.textContent = 'Светлая тема';
            } else {
                themeIcon.textContent = '🌙';
                themeText.textContent = 'Тёмная тема';
            }
        }
    }

    // Получаем текущую тему
    getCurrentTheme() {
        return this.currentTheme;
    }
}

// Создаем глобальный экземпляр менеджера тем
window.themeManager = new ThemeManager();