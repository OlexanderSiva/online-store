// Менеджер модальных окон
class ModalManager {
    constructor() {
        this.modals = new Map();
        this.activeModal = null;
        this.modalStack = [];
        this.isOpening = false; // Флаг для отслеживания процесса открытия
        this.init();
    }

    init() {
        this.createOverlay();
        this.bindGlobalEvents();
    }

    createOverlay() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'modal-overlay';
        this.overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        // Исправляем обработчик клика
        this.overlay.addEventListener('click', (e) => {
            // Проверяем, что клик именно на overlay, а не на его дочерних элементах
            if (e.target === this.overlay && !this.isOpening) {
                this.closeActive();
            }
        });
        
        document.body.appendChild(this.overlay);
    }

    bindGlobalEvents() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal && !this.isOpening) {
                this.closeActive();
            }
        });
    }

    register(modalId, content, options = {}) {
        let modal = this.modals.get(modalId);
        
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = modalId;
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-labelledby', `${modalId}-title`);
            
            if (options.width) {
                modal.style.width = options.width;
            }

            modal.innerHTML = `
                <div class="modal-header">
                    <h3 id="${modalId}-title">${options.title || ''}</h3>
                    <button class="modal-close" aria-label="Закрыть окно">×</button>
                </div>
                <div class="modal-content">
                    ${content}
                </div>
                ${options.footer ? `
                <div class="modal-footer">
                    ${options.footer}
                </div>
                ` : ''}
            `;

            const closeBtn = modal.querySelector('.modal-close');
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Предотвращаем всплытие
                this.close(modalId);
            });

            document.body.appendChild(modal);
            this.modals.set(modalId, modal);
        }

        return modal;
    }

    open(modalId, content, options = {}) {
        this.isOpening = true; // Устанавливаем флаг открытия
        
        // Закрываем предыдущее модальное окно
        if (this.activeModal) {
            this.close(this.activeModal);
        }

        let modal = this.modals.get(modalId);
        
        if (!modal) {
            modal = this.register(modalId, content, options);
        } else {
            if (content) {
                const contentEl = modal.querySelector('.modal-content');
                if (contentEl) contentEl.innerHTML = content;
            }
            if (options.title) {
                const titleEl = modal.querySelector('.modal-header h3');
                if (titleEl) {
                    titleEl.textContent = options.title;
                    titleEl.id = `${modalId}-title`;
                }
            }
        }

        this.modalStack.push(modalId);
        this.activeModal = modalId;

        this.showOverlay();
        this.showModal(modal);
        this.trapFocus(modal);

        document.body.style.overflow = 'hidden';

        // Сбрасываем флаг открытия после небольшой задержки
        setTimeout(() => {
            this.isOpening = false;
        }, 100);

        return modal;
    }

    close(modalId) {
        const modal = this.modals.get(modalId);
        if (!modal) return;

        this.modalStack = this.modalStack.filter(id => id !== modalId);
        this.hideModal(modal);
        this.removeFocusTrap(modal);

        this.activeModal = this.modalStack[this.modalStack.length - 1] || null;

        if (this.modalStack.length === 0) {
            this.hideOverlay();
            document.body.style.overflow = '';
        } else {
            const prevModal = this.modals.get(this.activeModal);
            if (prevModal) {
                this.showModal(prevModal);
            }
        }
    }

    closeActive() {
        if (this.activeModal) {
            this.close(this.activeModal);
        }
    }

    showOverlay() {
        this.overlay.style.display = 'flex';
        setTimeout(() => {
            this.overlay.style.opacity = '1';
        }, 10);
    }

    hideOverlay() {
        this.overlay.style.opacity = '0';
        setTimeout(() => {
            this.overlay.style.display = 'none';
        }, 300);
    }

    showModal(modal) {
        modal.style.display = 'block';
        setTimeout(() => {
            modal.style.transform = 'translate(-50%, -50%) scale(1)';
            modal.style.opacity = '1';
        }, 10);
        modal.setAttribute('aria-hidden', 'false');
    }

    hideModal(modal) {
        modal.style.transform = 'translate(-50%, -50%) scale(0.9)';
        modal.style.opacity = '0';
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
        modal.setAttribute('aria-hidden', 'true');
    }

    trapFocus(modal) {
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        firstElement.focus();

        const handleTabKey = (e) => {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        };

        modal.addEventListener('keydown', handleTabKey);
        modal._focusTrapHandler = handleTabKey;
    }

    removeFocusTrap(modal) {
        if (modal._focusTrapHandler) {
            modal.removeEventListener('keydown', modal._focusTrapHandler);
            delete modal._focusTrapHandler;
        }
    }
}

// Создаем глобальный экземпляр менеджера модалок
window.modalManager = new ModalManager();

// Упрощенный API
window.Modal = {
    open: (id, content, options) => modalManager.open(id, content, options),
    close: (id) => modalManager.close(id),
    closeActive: () => modalManager.closeActive()
};