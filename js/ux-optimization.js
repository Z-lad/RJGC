// 风味寻踪 - 响应式设计和用户体验优化
// Taste Trekker - Responsive Design and User Experience Optimization

// 响应式设计配置
const ResponsiveConfig = {
    breakpoints: {
        mobile: 640,
        tablet: 768,
        desktop: 1024,
        wide: 1280
    },
    
    touchThreshold: {
        swipe: 50,      // 滑动阈值
        tap: 300,       // 点击延迟
        longPress: 500  // 长按阈值
    },
    
    animation: {
        duration: {
            fast: 150,
            normal: 300,
            slow: 500
        },
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    
    performance: {
        debounceDelay: 250,
        throttleDelay: 100,
        lazyLoadOffset: 100
    }
};

// 用户体验管理器
const UXManager = {
    // 初始化用户体验
    init: function() {
        this.setupResponsiveLayout();
        this.setupTouchInteractions();
        this.setupKeyboardNavigation();
        this.setupAccessibility();
        this.setupPerformanceOptimizations();
        this.setupErrorHandling();
        this.setupLoadingStates();
        this.setupAnimations();
        this.setupOfflineSupport();
        this.setupNotificationSystem();
        
        console.log('🎨 UX管理器初始化完成');
    },
    
    // 设置响应式布局
    setupResponsiveLayout: function() {
        const handleResize = this.debounce(() => {
            const width = window.innerWidth;
            const deviceType = this.getDeviceType(width);
            
            document.body.classList.remove('mobile', 'tablet', 'desktop', 'wide');
            document.body.classList.add(deviceType);
            
            // 调整布局
            this.adjustLayoutForDevice(deviceType);
            
            // 触发响应式事件
            window.dispatchEvent(new CustomEvent('responsive-change', { detail: { deviceType, width } }));
            
        }, ResponsiveConfig.performance.debounceDelay);
        
        window.addEventListener('resize', handleResize);
        handleResize(); // 初始调用
    },
    
    // 获取设备类型
    getDeviceType: function(width) {
        if (width < ResponsiveConfig.breakpoints.mobile) return 'mobile';
        if (width < ResponsiveConfig.breakpoints.tablet) return 'tablet';
        if (width < ResponsiveConfig.breakpoints.desktop) return 'desktop';
        return 'wide';
    },
    
    // 调整设备布局
    adjustLayoutForDevice: function(deviceType) {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('main-content');
        const mobileNav = document.getElementById('mobile-nav');
        
        if (deviceType === 'mobile') {
            // 移动端布局
            if (sidebar) {
                sidebar.classList.add('mobile-sidebar');
                sidebar.style.transform = 'translateX(-100%)';
            }
            
            if (mobileNav) {
                mobileNav.style.display = 'block';
            }
            
            // 调整卡片布局
            document.querySelectorAll('.grid').forEach(grid => {
                grid.classList.remove('grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5', 'grid-cols-6');
                grid.classList.add('grid-cols-1');
            });
            
        } else if (deviceType === 'tablet') {
            // 平板布局
            if (sidebar) {
                sidebar.classList.remove('mobile-sidebar');
                sidebar.style.transform = 'translateX(0)';
            }
            
            if (mobileNav) {
                mobileNav.style.display = 'none';
            }
            
            // 调整卡片布局
            document.querySelectorAll('.grid').forEach(grid => {
                grid.classList.remove('grid-cols-1', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5', 'grid-cols-6');
                grid.classList.add('grid-cols-2');
            });
            
        } else {
            // 桌面布局
            if (sidebar) {
                sidebar.classList.remove('mobile-sidebar');
                sidebar.style.transform = 'translateX(0)';
            }
            
            if (mobileNav) {
                mobileNav.style.display = 'none';
            }
            
            // 恢复原始网格布局
            document.querySelectorAll('.grid').forEach(grid => {
                grid.classList.remove('grid-cols-1', 'grid-cols-2');
            });
        }
    },
    
    // 设置触摸交互
    setupTouchInteractions: function() {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;
        let touchStartTime = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
            touchStartTime = Date.now();
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            const deltaTime = Date.now() - touchStartTime;
            
            // 检测滑动
            if (Math.abs(deltaX) > ResponsiveConfig.touchThreshold.swipe && 
                Math.abs(deltaX) > Math.abs(deltaY) && 
                deltaTime < ResponsiveConfig.touchThreshold.tap) {
                
                if (deltaX > 0) {
                    this.handleSwipeRight();
                } else {
                    this.handleSwipeLeft();
                }
            }
            
            // 检测长按
            if (deltaTime > ResponsiveConfig.touchThreshold.longPress && 
                Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
                this.handleLongPress(e.target);
            }
        }, { passive: true });
        
        // 添加触摸反馈
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('button, .clickable, .card, .list-item');
            if (target) {
                target.style.transform = 'scale(0.98)';
                target.style.transition = 'transform 0.1s ease';
            }
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            const target = e.target.closest('button, .clickable, .card, .list-item');
            if (target) {
                setTimeout(() => {
                    target.style.transform = '';
                }, 100);
            }
        }, { passive: true });
    },
    
    // 处理右滑
    handleSwipeRight: function() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && window.innerWidth < ResponsiveConfig.breakpoints.tablet) {
            sidebar.style.transform = 'translateX(0)';
            sidebar.classList.add('sidebar-open');
        }
        
        // 触发返回操作
        if (window.navigation && window.navigation.canGoBack) {
            window.history.back();
        }
    },
    
    // 处理左滑
    handleSwipeLeft: function() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && window.innerWidth < ResponsiveConfig.breakpoints.tablet) {
            sidebar.style.transform = 'translateX(-100%)';
            sidebar.classList.remove('sidebar-open');
        }
    },
    
    // 处理长按
    handleLongPress: function(target) {
        // 添加长按视觉反馈
        target.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
        setTimeout(() => {
            target.style.backgroundColor = '';
        }, 500);
        
        // 触发长按菜单
        const longPressEvent = new CustomEvent('long-press', { detail: { target } });
        target.dispatchEvent(longPressEvent);
    },
    
    // 设置键盘导航
    setupKeyboardNavigation: function() {
        document.addEventListener('keydown', (e) => {
            // ESC键关闭模态框
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            
            // 方向键导航
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                this.handleArrowKeys(e.key);
            }
            
            // Tab键焦点管理
            if (e.key === 'Tab') {
                this.manageFocus(e);
            }
            
            // 搜索快捷键
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.focusSearch();
            }
        });
        
        // 添加焦点样式
        document.addEventListener('focusin', (e) => {
            if (e.target.matches('button, input, textarea, select, a, [tabindex]')) {
                e.target.classList.add('focus-visible');
            }
        });
        
        document.addEventListener('focusout', (e) => {
            e.target.classList.remove('focus-visible');
        });
    },
    
    // 处理方向键
    handleArrowKeys: function(key) {
        const carousel = document.querySelector('.carousel-container');
        if (carousel) {
            if (key === 'ArrowLeft') {
                this.navigateCarousel(-1);
            } else {
                this.navigateCarousel(1);
            }
        }
    },
    
    // 管理焦点
    manageFocus: function(e) {
        const focusableElements = document.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    },
    
    // 设置无障碍访问
    setupAccessibility: function() {
        // 添加ARIA标签
        this.addAriaLabels();
        
        // 设置高对比度模式
        this.setupHighContrastMode();
        
        // 设置字体大小调整
        this.setupFontSizeAdjustment();
        
        // 设置屏幕阅读器支持
        this.setupScreenReaderSupport();
        
        // 添加跳过导航链接
        this.addSkipLinks();
    },
    
    // 添加ARIA标签
    addAriaLabels: function() {
        document.querySelectorAll('button').forEach(button => {
            if (!button.getAttribute('aria-label') && !button.textContent.trim()) {
                const icon = button.querySelector('i');
                if (icon) {
                    const iconClass = icon.className;
                    if (iconClass.includes('search')) button.setAttribute('aria-label', '搜索');
                    else if (iconClass.includes('menu')) button.setAttribute('aria-label', '菜单');
                    else if (iconClass.includes('close')) button.setAttribute('aria-label', '关闭');
                    else if (iconClass.includes('back')) button.setAttribute('aria-label', '返回');
                }
            }
        });
    },
    
    // 设置高对比度模式
    setupHighContrastMode: function() {
        const mediaQuery = window.matchMedia('(prefers-contrast: high)');
        const handleContrastChange = (e) => {
            if (e.matches) {
                document.body.classList.add('high-contrast');
            } else {
                document.body.classList.remove('high-contrast');
            }
        };
        
        mediaQuery.addListener(handleContrastChange);
        handleContrastChange(mediaQuery);
    },
    
    // 设置字体大小调整
    setupFontSizeAdjustment: function() {
        // 添加字体大小控制
        const fontSizeControls = document.createElement('div');
        fontSizeControls.className = 'font-size-controls fixed bottom-4 right-4 z-50';
        fontSizeControls.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-2 flex space-x-2">
                <button class="btn btn-sm" onclick="adjustFontSize(-1)" aria-label="减小字体">
                    <i class="fas fa-minus"></i>
                </button>
                <button class="btn btn-sm" onclick="adjustFontSize(0)" aria-label="重置字体">
                    <i class="fas fa-font"></i>
                </button>
                <button class="btn btn-sm" onclick="adjustFontSize(1)" aria-label="增大字体">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(fontSizeControls);
    },
    
    // 设置屏幕阅读器支持
    setupScreenReaderSupport: function() {
        // 添加屏幕阅读器专用内容
        document.querySelectorAll('.card, .list-item, .button').forEach(element => {
            if (!element.getAttribute('role')) {
                if (element.classList.contains('card')) element.setAttribute('role', 'article');
                else if (element.classList.contains('button')) element.setAttribute('role', 'button');
                else if (element.classList.contains('list-item')) element.setAttribute('role', 'listitem');
            }
        });
        
        // 添加状态区域
        const statusRegion = document.createElement('div');
        statusRegion.className = 'sr-only';
        statusRegion.setAttribute('aria-live', 'polite');
        statusRegion.setAttribute('aria-atomic', 'true');
        statusRegion.id = 'screen-reader-status';
        document.body.appendChild(statusRegion);
    },
    
    // 添加跳过导航链接
    addSkipLinks: function() {
        const skipLinks = document.createElement('div');
        skipLinks.className = 'skip-links';
        skipLinks.innerHTML = `
            <a href="#main-content" class="skip-link">跳到主内容</a>
            <a href="#search" class="skip-link">跳到搜索</a>
            <a href="#navigation" class="skip-link">跳到导航</a>
        `;
        document.body.insertBefore(skipLinks, document.body.firstChild);
    },
    
    // 设置性能优化
    setupPerformanceOptimizations: function() {
        // 图片懒加载
        this.setupLazyLoading();
        
        // 防抖和节流
        this.setupDebouncing();
        
        // 内存管理
        this.setupMemoryManagement();
        
        // 资源预加载
        this.setupResourcePreloading();
    },
    
    // 设置懒加载
    setupLazyLoading: function() {
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        }, {
            rootMargin: `${ResponsiveConfig.performance.lazyLoadOffset}px`
        });
        
        images.forEach(img => imageObserver.observe(img));
    },
    
    // 设置防抖
    setupDebouncing: function() {
        // 搜索防抖
        const searchInputs = document.querySelectorAll('input[type="search"], input[placeholder*="搜索"]');
        searchInputs.forEach(input => {
            input.addEventListener('input', this.debounce((e) => {
                this.handleSearch(e.target.value);
            }, ResponsiveConfig.performance.debounceDelay));
        });
        
        // 滚动防抖
        window.addEventListener('scroll', this.throttle(() => {
            this.handleScroll();
        }, ResponsiveConfig.performance.throttleDelay));
    },
    
    // 设置内存管理
    setupMemoryManagement: function() {
        // 清理事件监听器
        window.addEventListener('beforeunload', () => {
            this.cleanupEventListeners();
        });
        
        // 清理定时器
        window.addEventListener('pagehide', () => {
            this.cleanupTimers();
        });
    },
    
    // 设置资源预加载
    setupResourcePreloading: function() {
        // 预加载关键资源
        const criticalResources = [
            '/images/logo.png',
            '/images/hero-bg.jpg',
            '/fonts/main-font.woff2'
        ];
        
        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = resource.includes('.png') || resource.includes('.jpg') ? 'image' : 'font';
            if (link.as === 'font') {
                link.crossOrigin = 'anonymous';
            }
            document.head.appendChild(link);
        });
    },
    
    // 设置错误处理
    setupErrorHandling: function() {
        // 全局错误处理
        window.addEventListener('error', (e) => {
            this.handleError(e.error, e.message, e.filename, e.lineno, e.colno);
        });
        
        // Promise错误处理
        window.addEventListener('unhandledrejection', (e) => {
            this.handlePromiseRejection(e.reason);
        });
        
        // 网络错误处理
        window.addEventListener('offline', () => {
            this.handleOffline();
        });
        
        window.addEventListener('online', () => {
            this.handleOnline();
        });
    },
    
    // 处理错误
    handleError: function(error, message, filename, lineno, colno) {
        console.error('🚨 全局错误:', error, message, filename, lineno, colno);
        
        // 显示用户友好的错误信息
        this.showErrorNotification('发生了一个错误，请稍后重试');
        
        // 记录错误到本地存储
        const errorLog = JSON.parse(localStorage.getItem('errorLog') || '[]');
        errorLog.push({
            timestamp: new Date().toISOString(),
            message: message,
            filename: filename,
            lineno: lineno,
            colno: colno,
            userAgent: navigator.userAgent,
            url: window.location.href
        });
        
        // 限制错误日志数量
        if (errorLog.length > 100) {
            errorLog.splice(0, errorLog.length - 100);
        }
        
        localStorage.setItem('errorLog', JSON.stringify(errorLog));
    },
    
    // 显示错误通知
    showErrorNotification: function(message) {
        const notification = document.createElement('div');
        notification.className = 'error-notification fixed top-4 right-4 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-exclamation-circle mr-2"></i>
                <span>${message}</span>
                <button class="ml-4" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 自动移除
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    },
    
    // 设置加载状态
    setupLoadingStates: function() {
        // 添加全局加载指示器
        this.addGlobalLoadingIndicator();
        
        // 设置按钮加载状态
        this.setupButtonLoadingStates();
        
        // 设置内容加载状态
        this.setupContentLoadingStates();
    },
    
    // 添加全局加载指示器
    addGlobalLoadingIndicator: function() {
        const loadingIndicator = document.createElement('div');
        loadingIndicator.className = 'global-loading-indicator fixed top-0 left-0 w-full h-1 bg-blue-500 z-50';
        loadingIndicator.style.transform = 'translateX(-100%)';
        loadingIndicator.style.transition = 'transform 0.3s ease';
        document.body.appendChild(loadingIndicator);
        
        // 监听页面加载
        window.addEventListener('load', () => {
            loadingIndicator.style.transform = 'translateX(0)';
            setTimeout(() => {
                loadingIndicator.style.transform = 'translateX(100%)';
            }, 500);
        });
    },
    
    // 设置按钮加载状态
    setupButtonLoadingStates: function() {
        // 为所有按钮添加点击加载效果
        document.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (button && button.type !== 'submit') {
                this.addButtonLoadingState(button);
            }
        });
    },
    
    // 添加按钮加载状态
    addButtonLoadingState: function(button) {
        const originalContent = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>加载中...';
        button.disabled = true;
        
        // 模拟加载完成
        setTimeout(() => {
            button.innerHTML = originalContent;
            button.disabled = false;
        }, 1000);
    },
    
    // 设置内容加载状态
    setupContentLoadingStates: function() {
        // 为卡片添加骨架屏
        this.addSkeletonScreens();
        
        // 为列表添加加载状态
        this.addListLoadingStates();
    },
    
    // 添加骨架屏
    addSkeletonScreens: function() {
        const style = document.createElement('style');
        style.textContent = `
            .skeleton {
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: skeleton-loading 1.5s infinite;
            }
            
            @keyframes skeleton-loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
            
            .skeleton-text {
                height: 1em;
                border-radius: 4px;
                margin-bottom: 0.5em;
            }
            
            .skeleton-card {
                border-radius: 8px;
                padding: 1rem;
                background: white;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
        `;
        document.head.appendChild(style);
    },
    
    // 设置动画
    setupAnimations: function() {
        // 添加CSS动画
        this.addCSSAnimations();
        
        // 设置滚动动画
        this.setupScrollAnimations();
        
        // 设置过渡动画
        this.setupTransitionAnimations();
    },
    
    // 添加CSS动画
    addCSSAnimations: function() {
        const style = document.createElement('style');
        style.textContent = `
            .fade-in {
                animation: fadeIn 0.5s ease-in-out;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            .slide-in-left {
                animation: slideInLeft 0.3s ease-out;
            }
            
            @keyframes slideInLeft {
                from { transform: translateX(-100%); }
                to { transform: translateX(0); }
            }
            
            .slide-in-right {
                animation: slideInRight 0.3s ease-out;
            }
            
            @keyframes slideInRight {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
            
            .bounce-in {
                animation: bounceIn 0.6s ease-out;
            }
            
            @keyframes bounceIn {
                0% { transform: scale(0.3); opacity: 0; }
                50% { transform: scale(1.05); }
                70% { transform: scale(0.9); }
                100% { transform: scale(1); opacity: 1; }
            }
            
            .pulse {
                animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
            
            .shake {
                animation: shake 0.5s ease-in-out;
            }
            
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-10px); }
                75% { transform: translateX(10px); }
            }
        `;
        document.head.appendChild(style);
    },
    
    // 设置滚动动画
    setupScrollAnimations: function() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        document.querySelectorAll('.animate-on-scroll').forEach(element => {
            observer.observe(element);
        });
    },
    
    // 设置过渡动画
    setupTransitionAnimations: function() {
        // 页面过渡
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="/"]');
            if (link && !link.target && !link.hasAttribute('data-no-animation')) {
                e.preventDefault();
                this.animatePageTransition(link.href);
            }
        });
    },
    
    // 动画页面过渡
    animatePageTransition: function(url) {
        const overlay = document.createElement('div');
        overlay.className = 'page-transition-overlay fixed inset-0 bg-white z-50';
        overlay.style.opacity = '0';
        document.body.appendChild(overlay);
        
        // 淡出动画
        overlay.style.transition = 'opacity 0.3s ease';
        overlay.style.opacity = '1';
        
        setTimeout(() => {
            window.location.href = url;
        }, 300);
    },
    
    // 设置离线支持
    setupOfflineSupport: function() {
        // 注册Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker 注册成功:', registration);
                })
                .catch(error => {
                    console.log('Service Worker 注册失败:', error);
                });
        }
        
        // 缓存策略
        this.setupCacheStrategy();
        
        // 离线通知
        this.setupOfflineNotification();
    },
    
    // 设置缓存策略
    setupCacheStrategy: function() {
        // 检查网络状态
        const updateOnlineStatus = () => {
            const isOnline = navigator.onLine;
            document.body.classList.toggle('offline', !isOnline);
            
            if (!isOnline) {
                this.showOfflineNotification();
            } else {
                this.hideOfflineNotification();
            }
        };
        
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();
    },
    
    // 显示离线通知
    showOfflineNotification: function() {
        const notification = document.createElement('div');
        notification.className = 'offline-notification fixed top-4 left-4 bg-yellow-500 text-white p-4 rounded-lg shadow-lg z-50';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-wifi mr-2"></i>
                <span>您当前处于离线状态</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 3秒后自动隐藏
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 3000);
    },
    
    // 设置通知系统
    setupNotificationSystem: function() {
        // 请求通知权限
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
        
        // 添加通知样式
        this.addNotificationStyles();
    },
    
    // 添加通知样式
    addNotificationStyles: function() {
        const style = document.createElement('style');
        style.textContent = `
            .notification-container {
                position: fixed;
                top: 1rem;
                right: 1rem;
                z-index: 1000;
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .notification {
                background: white;
                border-radius: 0.5rem;
                box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                padding: 1rem;
                min-width: 300px;
                transform: translateX(400px);
                transition: transform 0.3s ease;
            }
            
            .notification.show {
                transform: translateX(0);
            }
            
            .notification.success {
                border-left: 4px solid #10b981;
            }
            
            .notification.error {
                border-left: 4px solid #ef4444;
            }
            
            .notification.warning {
                border-left: 4px solid #f59e0b;
            }
            
            .notification.info {
                border-left: 4px solid #3b82f6;
            }
        `;
        document.head.appendChild(style);
        
        // 创建通知容器
        const container = document.createElement('div');
        container.className = 'notification-container';
        document.body.appendChild(container);
    },
    
    // 工具函数：防抖
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // 工具函数：节流
    throttle: function(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // 工具函数：清理事件监听器
    cleanupEventListeners: function() {
        // 清理所有事件监听器
        const events = ['click', 'scroll', 'resize', 'touchstart', 'touchend', 'keydown'];
        events.forEach(event => {
            document.removeEventListener(event, this.handleEvent);
        });
    },
    
    // 工具函数：清理定时器
    cleanupTimers: function() {
        // 清理所有定时器
        const highestTimeoutId = setTimeout(() => {});
        for (let i = 0; i < highestTimeoutId; i++) {
            clearTimeout(i);
        }
    }
};

// 全局UX函数
function adjustFontSize(delta) {
    const currentSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let newSize;
    
    if (delta === 0) {
        newSize = 16; // 重置为默认大小
    } else {
        newSize = currentSize + delta;
        newSize = Math.max(12, Math.min(24, newSize)); // 限制范围
    }
    
    document.documentElement.style.fontSize = newSize + 'px';
    localStorage.setItem('fontSize', newSize);
}

function showToast(message, type = 'info', duration = 3000) {
    const container = document.querySelector('.notification-container') || document.body;
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} mr-2"></i>
                <span>${message}</span>
            </div>
            <button class="ml-4" onclick="this.closest('.notification').remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    container.appendChild(notification);
    
    // 显示动画
    setTimeout(() => notification.classList.add('show'), 10);
    
    // 自动移除
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, duration);
}

function closeAllModals() {
    document.querySelectorAll('.modal, .fixed.inset-0').forEach(modal => {
        modal.remove();
    });
}

function focusSearch() {
    const searchInput = document.querySelector('input[type="search"], input[placeholder*="搜索"]');
    if (searchInput) {
        searchInput.focus();
    }
}

// 初始化UX管理器
document.addEventListener('DOMContentLoaded', () => {
    UXManager.init();
    
    // 恢复用户偏好
    const savedFontSize = localStorage.getItem('fontSize');
    if (savedFontSize) {
        document.documentElement.style.fontSize = savedFontSize + 'px';
    }
});

// 导出函数供其他模块使用
window.UXManager = UXManager;
window.adjustFontSize = adjustFontSize;
window.showToast = showToast;
window.closeAllModals = closeAllModals;
window.focusSearch = focusSearch;