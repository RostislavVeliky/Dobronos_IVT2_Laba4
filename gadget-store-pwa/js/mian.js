// ================================================
// MAIN.JS - Основной JavaScript файл
// Gadget Store PWA Application
// ================================================

(function() {
    'use strict';

    // ============================================
    // ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
    // ============================================
    const appFunctions = {};

    // ============================================
    // ИНИЦИАЛИЗАЦИЯ
    // ============================================
    document.addEventListener('DOMContentLoaded', function() {
        initMobileMenu();
        initCountdown();
        updateCartCount();

        console.log('✅ Gadget Store PWA загружен');
    });

    // ============================================
    // МОБИЛЬНОЕ МЕНЮ
    // ============================================
    function initMobileMenu() {
        const menuBtn = document.getElementById('menuBtn');
        const closeMenuBtn = document.getElementById('closeMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        const overlay = createOverlay();

        if (!menuBtn || !mobileMenu) return;

        // Открытие меню
        menuBtn.addEventListener('click', function() {
            mobileMenu.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        // Закрытие меню
        if (closeMenuBtn) {
            closeMenuBtn.addEventListener('click', closeMenu);
        }

        // Закрытие при клике на overlay
        overlay.addEventListener('click', closeMenu);

        function closeMenu() {
            mobileMenu.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        // Закрытие при клике на ссылку
        const menuLinks = mobileMenu.querySelectorAll('.mobile-menu__link');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                setTimeout(closeMenu, 200);
            });
        });
    }

    // ============================================
    // OVERLAY (ЗАТЕМНЕНИЕ)
    // ============================================
    function createOverlay() {
        let overlay = document.querySelector('.overlay');

        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'overlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.5);
                z-index: 150;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s;
            `;
            document.body.appendChild(overlay);
        }

        // Стили для активного overlay
        const style = document.createElement('style');
        style.textContent = `
            .overlay.active {
                opacity: 1 !important;
                visibility: visible !important;
            }
        `;
        document.head.appendChild(style);

        return overlay;
    }

    // ============================================
    // ОБРАТНЫЙ ОТСЧЕТ
    // ============================================
    function initCountdown() {
        const daysEl = document.getElementById('days');
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');

        if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

        // Конечная дата (например, через 3 дня)
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 3);
        endDate.setHours(23, 59, 59);

        function updateCountdown() {
            const now = new Date().getTime();
            const distance = endDate - now;

            if (distance < 0) {
                clearInterval(countdownInterval);
                daysEl.textContent = '00';
                hoursEl.textContent = '00';
                minutesEl.textContent = '00';
                secondsEl.textContent = '00';
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            daysEl.textContent = String(days).padStart(2, '0');
            hoursEl.textContent = String(hours).padStart(2, '0');
            minutesEl.textContent = String(minutes).padStart(2, '0');
            secondsEl.textContent = String(seconds).padStart(2, '0');
        }

        updateCountdown();
        const countdownInterval = setInterval(updateCountdown, 1000);
    }

    // ============================================
    // КОРЗИНА
    // ============================================
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const cartCountElements = document.querySelectorAll('.header__cart-count');

        cartCountElements.forEach(el => {
            el.textContent = cart.length;

            if (cart.length === 0) {
                el.style.display = 'none';
            } else {
                el.style.display = 'block';
            }
        });
    }

    function addToCart(product) {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        cart.push(product);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showNotification('Товар добавлен в корзину!', 'success');
    }

    function removeFromCart(productId) {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const filtered = cart.filter(item => item.id !== productId);
        localStorage.setItem('cart', JSON.stringify(filtered));
        updateCartCount();
    }

    function clearCart() {
        localStorage.removeItem('cart');
        updateCartCount();
    }

    // ============================================
    // УВЕДОМЛЕНИЯ
    // ============================================
    function showNotification(message, type = 'info') {
        // Удаляем предыдущее уведомление
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        // Создаем новое уведомление
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Автоматическое удаление через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);

        // Добавляем стили для анимации выхода
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // ============================================
    // СЛАЙДЕР
    // ============================================
    function initSlider(sliderSelector) {
        const slider = document.querySelector(sliderSelector);
        if (!slider) return;

        const slides = slider.querySelectorAll('.hero-slider__slide');
        const dots = slider.querySelectorAll('.hero-slider__dot');
        let currentSlide = 0;
        let slideInterval;

        function showSlide(index) {
            slides.forEach(slide => slide.classList.remove('hero-slider__slide--active'));
            dots.forEach(dot => dot.classList.remove('hero-slider__dot--active'));

            slides[index].classList.add('hero-slider__slide--active');
            dots[index].classList.add('hero-slider__dot--active');
        }

        function nextSlide() {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }

        function startAutoplay() {
            slideInterval = setInterval(nextSlide, 5000);
        }

        function stopAutoplay() {
            clearInterval(slideInterval);
        }

        // Клики по точкам
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                currentSlide = index;
                showSlide(currentSlide);
                stopAutoplay();
                startAutoplay();
            });
        });

        // Свайп на мобильных
        let touchStartX = 0;
        let touchEndX = 0;

        slider.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        slider.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });

        function handleSwipe() {
            if (touchEndX < touchStartX - 50) {
                nextSlide();
                stopAutoplay();
                startAutoplay();
            }
            if (touchEndX > touchStartX + 50) {
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                showSlide(currentSlide);
                stopAutoplay();
                startAutoplay();
            }
        }

        startAutoplay();
    }

    // ============================================
    // ФОРМАТИРОВАНИЕ ЦЕНЫ
    // ============================================
    function formatPrice(price) {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0
        }).format(price);
    }

    // ============================================
    // ВАЛИДАЦИЯ ФОРМ
    // ============================================
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function validatePhone(phone) {
        const re = /^[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/;
        return re.test(phone);
    }

    // ============================================
    // LAZY LOADING ИЗОБРАЖЕНИЙ
    // ============================================
    function initLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');

        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // ============================================
    // ПЛАВНАЯ ПРОКРУТКА
    // ============================================
    function smoothScroll(target) {
        const element = document.querySelector(target);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // ============================================
    // ЭКСПОРТ ФУНКЦИЙ
    // ============================================
    appFunctions.updateCartCount = updateCartCount;
    appFunctions.addToCart = addToCart;
    appFunctions.removeFromCart = removeFromCart;
    appFunctions.clearCart = clearCart;
    appFunctions.showNotification = showNotification;
    appFunctions.formatPrice = formatPrice;
    appFunctions.validateEmail = validateEmail;
    appFunctions.validatePhone = validatePhone;
    appFunctions.smoothScroll = smoothScroll;
    appFunctions.initSlider = initSlider;
    appFunctions.initLazyLoading = initLazyLoading;

    // Делаем функции доступными глобально
    window.appFunctions = appFunctions;

    // ============================================
    // ИНИЦИАЛИЗАЦИЯ ДОПОЛНИТЕЛЬНЫХ МОДУЛЕЙ
    // ============================================

    // Инициализация слайдера на главной
    if (document.querySelector('.hero-slider')) {
        initSlider('.hero-slider');
    }

    // Инициализация lazy loading
    if ('IntersectionObserver' in window) {
        initLazyLoading();
    }

    // ============================================
    // SERVICE WORKER
    // ============================================
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('✅ Service Worker зарегистрирован:', registration.scope);
                })
                .catch(error => {
                    console.log('❌ Ошибка регистрации Service Worker:', error);
                });
        });
    }

})();