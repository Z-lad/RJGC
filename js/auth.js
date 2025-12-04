// 风味寻踪 - 用户认证系统
// Taste Trekker - Authentication System

// 认证状态管理
const AuthState = {
    isLoggedIn: false,
    currentUser: null,
    token: null
};

// 初始化认证系统
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();
});

function initializeAuth() {
    console.log('🔐 初始化认证系统...');
    
    // 设置认证表单事件监听器
    setupAuthFormListener();
    
    // 检查本地存储的认证状态
    checkStoredAuth();
    
    // 设置登出按钮事件监听器
    setupLogoutListener();
    
    console.log('✅ 认证系统初始化完成');
}

// 设置认证表单事件监听器
function setupAuthFormListener() {
    const authForm = document.getElementById('authForm');
    if (authForm) {
        authForm.addEventListener('submit', handleAuthSubmit);
    }
}

// 处理认证表单提交
function handleAuthSubmit(event) {
    event.preventDefault();
    
    const isLogin = document.getElementById('authTitle').textContent === '登录';
    
    if (isLogin) {
        handleLogin();
    } else {
        handleRegister();
    }
}

// 处理登录
function handleLogin() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        showToast('请填写邮箱和密码', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showToast('请输入有效的邮箱地址', 'error');
        return;
    }
    
    // 模拟登录验证
    simulateLogin(email, password);
}

// 处理注册
function handleRegister() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const username = document.getElementById('username').value.trim();
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!email || !password || !username || !confirmPassword) {
        showToast('请填写所有必填项', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showToast('请输入有效的邮箱地址', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('密码长度至少为6位', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('两次输入的密码不一致', 'error');
        return;
    }
    
    if (username.length < 2) {
        showToast('用户名长度至少为2位', 'error');
        return;
    }
    
    // 模拟注册
    simulateRegister(email, password, username);
}

// 模拟登录
function simulateLogin(email, password) {
    console.log(`🔐 模拟登录: ${email}`);
    
    // 显示加载状态
    showLoadingState(true);
    
    // 模拟API延迟
    setTimeout(() => {
        // 查找用户
        const user = MockData.users.find(u => u.email === email);
        
        if (user) {
            // 验证密码（这里简化处理）
            if (password === '123456' || password === 'password') {
                // 登录成功
                completeLogin(user);
            } else {
                showToast('密码错误', 'error');
            }
        } else {
            // 用户不存在，创建新用户
            const newUser = createNewUser(email, password);
            completeLogin(newUser);
        }
        
        showLoadingState(false);
    }, 1500);
}

// 模拟注册
function simulateRegister(email, password, username) {
    console.log(`📝 模拟注册: ${email}`);
    
    // 显示加载状态
    showLoadingState(true);
    
    // 模拟API延迟
    setTimeout(() => {
        // 检查邮箱是否已存在
        const existingUser = MockData.users.find(u => u.email === email);
        if (existingUser) {
            showToast('该邮箱已被注册', 'error');
            showLoadingState(false);
            return;
        }
        
        // 创建新用户
        const newUser = createNewUser(email, password, username);
        MockData.users.push(newUser);
        
        // 注册成功，自动登录
        completeLogin(newUser);
        showToast('注册成功！', 'success');
        showLoadingState(false);
    }, 1500);
}

// 创建新用户
function createNewUser(email, password, username = null) {
    const userId = MockData.users.length + 1;
    const displayName = username || email.split('@')[0];
    
    return {
        id: userId,
        username: displayName,
        email: email,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random&size=150`,
        isHunter: false,
        preferences: {
            cuisines: [],
            priceRange: 'medium',
            dietaryRestrictions: [],
            favoriteRestaurants: []
        },
        lists: [],
        reviews: 0,
        photos: 0,
        followers: 0,
        following: 0,
        createdAt: new Date().toISOString()
    };
}

// 完成登录
function completeLogin(user) {
    console.log(`✅ 登录成功: ${user.username}`);
    
    // 更新认证状态
    AuthState.isLoggedIn = true;
    AuthState.currentUser = user;
    AuthState.token = generateToken();
    
    // 更新应用状态
    AppState.currentUser = user;
    
    // 保存到本地存储
    saveAuthToStorage(user);
    
    // 更新UI
    updateUIAfterLogin(user);
    
    // 关闭模态框
    closeAuthModal();
    
    // 显示欢迎消息
    showToast(`欢迎回来，${user.username}！`, 'success');
    
    // 重新生成推荐（基于用户偏好）
    generateRecommendations();
    renderRecommendations();
}

// 处理登出
function handleLogout() {
    console.log('🚪 用户登出');
    
    // 清除认证状态
    AuthState.isLoggedIn = false;
    AuthState.currentUser = null;
    AuthState.token = null;
    
    // 更新应用状态
    AppState.currentUser = null;
    
    // 清除本地存储
    clearAuthFromStorage();
    
    // 更新UI
    updateUIAfterLogout();
    
    // 显示登出消息
    showToast('已成功登出', 'info');
    
    // 重新生成推荐（不基于用户偏好）
    generateRecommendations();
    renderRecommendations();
}

// 设置登出按钮事件监听器
function setupLogoutListener() {
    // 登出按钮会在用户资料页面中，这里先预留
    document.addEventListener('click', function(event) {
        if (event.target.id === 'logoutBtn' || event.target.closest('#logoutBtn')) {
            handleLogout();
        }
    });
}

// 检查本地存储的认证状态
function checkStoredAuth() {
    const savedUser = localStorage.getItem('tasteTrekker_user');
    const savedToken = localStorage.getItem('tasteTrekker_token');
    
    if (savedUser && savedToken) {
        try {
            const user = JSON.parse(savedUser);
            AuthState.isLoggedIn = true;
            AuthState.currentUser = user;
            AuthState.token = savedToken;
            AppState.currentUser = user;
            updateUIAfterLogin(user);
            console.log('✅ 从本地存储恢复用户会话');
        } catch (error) {
            console.log('❌ 本地存储数据损坏，清除认证信息');
            clearAuthFromStorage();
        }
    }
}

// 保存认证信息到本地存储
function saveAuthToStorage(user) {
    localStorage.setItem('tasteTrekker_user', JSON.stringify(user));
    localStorage.setItem('tasteTrekker_token', AuthState.token);
}

// 清除本地存储的认证信息
function clearAuthFromStorage() {
    localStorage.removeItem('tasteTrekker_user');
    localStorage.removeItem('tasteTrekker_token');
}

// 更新登录后的UI
function updateUIAfterLogin(user) {
    // 更新头部导航
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const userProfile = document.getElementById('userProfile');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    
    if (loginBtn) loginBtn.classList.add('hidden');
    if (registerBtn) registerBtn.classList.add('hidden');
    if (userProfile) userProfile.classList.remove('hidden');
    if (userAvatar) userAvatar.src = user.avatar;
    if (userName) userName.textContent = user.username;
    
    // 添加用户资料点击事件
    if (userProfile) {
        userProfile.addEventListener('click', () => {
            switchPage('profile');
        });
    }
    
    // 更新推荐内容（基于用户偏好）
    if (user.preferences && user.preferences.cuisines.length > 0) {
        generateRecommendations();
        renderRecommendations();
    }
}

// 更新登出后的UI
function updateUIAfterLogout() {
    // 更新头部导航
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const userProfile = document.getElementById('userProfile');
    
    if (loginBtn) loginBtn.classList.remove('hidden');
    if (registerBtn) registerBtn.classList.remove('hidden');
    if (userProfile) userProfile.classList.add('hidden');
    
    // 重置推荐内容
    generateRecommendations();
    renderRecommendations();
}

// 显示加载状态
function showLoadingState(show) {
    const submitBtn = document.querySelector('#authForm button[type="submit"]');
    if (submitBtn) {
        if (show) {
            submitBtn.innerHTML = '<span class="loading loading-spinner loading-sm mr-2"></span>处理中...';
            submitBtn.disabled = true;
        } else {
            const isLogin = document.getElementById('authTitle').textContent === '登录';
            submitBtn.innerHTML = isLogin ? '登录' : '注册';
            submitBtn.disabled = false;
        }
    }
}

// 验证邮箱格式
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// 生成简单令牌
function generateToken() {
    return 'token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// 获取当前用户信息
function getCurrentUser() {
    return AuthState.currentUser;
}

// 检查用户是否已登录
function isUserLoggedIn() {
    return AuthState.isLoggedIn;
}

// 检查用户是否是风味猎人
function isUserHunter() {
    return AuthState.isLoggedIn && AuthState.currentUser && AuthState.currentUser.isHunter;
}

// 获取用户偏好
function getUserPreferences() {
    return AuthState.isLoggedIn && AuthState.currentUser ? 
           AuthState.currentUser.preferences : null;
}

// 更新用户偏好
function updateUserPreferences(preferences) {
    if (!AuthState.isLoggedIn || !AuthState.currentUser) {
        console.log('❌ 用户未登录，无法更新偏好');
        return false;
    }
    
    // 更新本地用户数据
    AuthState.currentUser.preferences = { ...AuthState.currentUser.preferences, ...preferences };
    AppState.currentUser.preferences = AuthState.currentUser.preferences;
    
    // 更新本地存储
    saveAuthToStorage(AuthState.currentUser);
    
    console.log('✅ 用户偏好已更新');
    return true;
}

// 检查用户权限
function checkUserPermission(action) {
    if (!AuthState.isLoggedIn) {
        showToast('请先登录', 'warning');
        return false;
    }
    
    switch (action) {
        case 'review':
            return true; // 所有登录用户都可以评价
        case 'hunter':
            if (!AuthState.currentUser.isHunter) {
                showToast('需要成为风味猎人才能进行此操作', 'warning');
                return false;
            }
            return true;
        case 'admin':
            // 管理员权限检查
            return AuthState.currentUser && AuthState.currentUser.role === 'admin';
        default:
            return true;
    }
}

// 显示认证模态框（供其他模块调用）
function showAuthModal(mode = 'login') {
    const modal = document.getElementById('authModal');
    const title = document.getElementById('authTitle');
    const submitText = document.getElementById('authSubmitText');
    const switchText = document.getElementById('authSwitchText');
    const registerFields = document.getElementById('registerFields');
    
    if (mode === 'login') {
        title.textContent = '登录';
        submitText.textContent = '登录';
        switchText.innerHTML = `还没有账号？<button class="text-primary hover:underline" onclick="switchAuthMode()">立即注册</button>`;
        registerFields.classList.add('hidden');
    } else {
        title.textContent = '注册';
        submitText.textContent = '注册';
        switchText.innerHTML = `已有账号？<button class="text-primary hover:underline" onclick="switchAuthMode()">立即登录</button>`;
        registerFields.classList.remove('hidden');
    }
    
    modal.classList.add('modal-open');
}

// 关闭认证模态框（供其他模块调用）
function closeAuthModal() {
    const modal = document.getElementById('authModal');
    modal.classList.remove('modal-open');
    document.getElementById('authForm').reset();
}

// 切换认证模式（供其他模块调用）
function switchAuthMode() {
    const title = document.getElementById('authTitle');
    const isLogin = title.textContent === '登录';
    showAuthModal(isLogin ? 'register' : 'login');
}

// 导出函数供其他模块使用
window.AuthState = AuthState;
window.getCurrentUser = getCurrentUser;
window.isUserLoggedIn = isUserLoggedIn;
window.isUserHunter = isUserHunter;
window.getUserPreferences = getUserPreferences;
window.updateUserPreferences = updateUserPreferences;
window.checkUserPermission = checkUserPermission;
window.showAuthModal = showAuthModal;
window.closeAuthModal = closeAuthModal;
window.switchAuthMode = switchAuthMode;