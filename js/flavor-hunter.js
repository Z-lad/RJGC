// 风味寻踪 - 风味猎人认证系统
// Taste Trekker - Flavor Hunter Certification System

// 认证系统配置
const CertificationConfig = {
    levels: {
        NOVICE: { name: '新手猎人', minScore: 0, icon: '🌱', color: '#10b981' },
        EXPLORER: { name: '探索猎人', minScore: 100, icon: '🗺️', color: '#3b82f6' },
        EXPERT: { name: '专家猎人', minScore: 500, icon: '🏆', color: '#f59e0b' },
        MASTER: { name: '大师猎人', minScore: 1000, icon: '👑', color: '#ef4444' },
        LEGEND: { name: '传奇猎人', minScore: 2000, icon: '⭐', color: '#8b5cf6' }
    },
    
    achievements: {
        FIRST_REVIEW: { name: '初次评价', description: '发表第一条评价', points: 10, icon: '📝' },
        PHOTO_MASTER: { name: '摄影大师', description: '上传50张美食照片', points: 50, icon: '📸' },
        TASTE_EXPLORER: { name: '味觉探索者', description: '尝试10种不同菜系', points: 100, icon: '🌍' },
        LOCAL_EXPERT: { name: '本地专家', description: '评价20家本地餐厅', points: 150, icon: '🏠' },
        SOCIAL_BUTTERFLY: { name: '社交达人', description: '获得100个点赞', points: 80, icon: '💝' },
        QUALITY_REVIEWER: { name: '优质评价者', description: '获得50个有用投票', points: 120, icon: '👍' },
        ADVENTURE_SEEKER: { name: '冒险探索者', description: '尝试5家评分低于3星的餐厅', points: 200, icon: '🎯' },
        CULTURE_EXPLORER: { name: '文化探索者', description: '评价不同国家的餐厅', points: 300, icon: '🌏' },
        CONSISTENT_HUNTER: { name: '坚持猎人', description: '连续30天活跃', points: 250, icon: '🗓️' },
        COMMUNITY_HELPER: { name: '社区助手', description: '帮助10位用户', points: 180, icon: '🤝' }
    },
    
    challenges: {
        DAILY_LOGIN: { name: '每日登录', description: '每天登录应用', points: 5, frequency: 'daily' },
        WEEKLY_REVIEW: { name: '每周评价', description: '每周发表3条评价', points: 30, frequency: 'weekly' },
        MONTHLY_EXPLORATION: { name: '月度探索', description: '每月探索5家新餐厅', points: 100, frequency: 'monthly' },
        SEASONAL_SPECIAL: { name: '季节特色', description: '评价当季特色菜品', points: 80, frequency: 'seasonal' }
    },
    
    certificationRequirements: {
        minReviews: 10,
        minPhotos: 20,
        minHelpfulVotes: 50,
        minConsistencyDays: 30,
        maxReportedReviews: 3
    }
};

// 风味猎人认证管理器
const FlavorHunterManager = {
    // 初始化认证系统
    init: function() {
        this.loadUserCertificationData();
        this.setupCertificationUI();
        this.startProgressTracking();
        this.checkDailyChallenges();
        this.setupCertificationEvents();
        
        console.log('🏹 风味猎人认证系统初始化完成');
    },
    
    // 加载用户认证数据
    loadUserCertificationData: function() {
        const userId = AuthManager.getCurrentUser()?.id;
        if (!userId) return;
        
        const certificationData = localStorage.getItem(`certification_${userId}`);
        if (certificationData) {
            this.certificationData = JSON.parse(certificationData);
        } else {
            this.certificationData = this.getDefaultCertificationData();
            this.saveCertificationData();
        }
    },
    
    // 获取默认认证数据
    getDefaultCertificationData: function() {
        return {
            level: 'NOVICE',
            totalPoints: 0,
            achievements: [],
            challenges: {},
            statistics: {
                totalReviews: 0,
                totalPhotos: 0,
                totalHelpfulVotes: 0,
                totalLikes: 0,
                restaurantsExplored: new Set(),
                cuisinesTried: new Set(),
                consistencyStreak: 0,
                lastActiveDate: null,
                reportedReviews: 0
            },
            certificationStatus: 'NOT_CERTIFIED',
            certificationProgress: 0,
            nextLevelProgress: 0
        };
    },
    
    // 保存认证数据
    saveCertificationData: function() {
        const userId = AuthManager.getCurrentUser()?.id;
        if (!userId) return;
        
        // 转换Set为数组以便序列化
        const dataToSave = {
            ...this.certificationData,
            statistics: {
                ...this.certificationData.statistics,
                restaurantsExplored: Array.from(this.certificationData.statistics.restaurantsExplored),
                cuisinesTried: Array.from(this.certificationData.statistics.cuisinesTried)
            }
        };
        
        localStorage.setItem(`certification_${userId}`, JSON.stringify(dataToSave));
    },
    
    // 设置认证UI
    setupCertificationUI: function() {
        this.createCertificationBadge();
        this.createProgressBar();
        this.createAchievementsPanel();
        this.createChallengesPanel();
        this.createCertificationModal();
    },
    
    // 创建认证徽章
    createCertificationBadge: function() {
        const badge = document.createElement('div');
        badge.className = 'flavor-hunter-badge fixed top-4 left-4 z-40';
        badge.innerHTML = `
            <div class="bg-white rounded-full shadow-lg p-3 cursor-pointer hover:shadow-xl transition-all duration-300" onclick="FlavorHunterManager.openCertificationModal()">
                <div class="text-center">
                    <div class="text-2xl mb-1" id="hunter-level-icon">${this.getCurrentLevel().icon}</div>
                    <div class="text-xs font-semibold text-gray-700" id="hunter-level-name">${this.getCurrentLevel().name}</div>
                    <div class="text-xs text-gray-500" id="hunter-points">${this.certificationData.totalPoints}分</div>
                </div>
                <div class="mt-2">
                    <div class="w-full bg-gray-200 rounded-full h-1">
                        <div class="bg-blue-500 h-1 rounded-full transition-all duration-300" id="level-progress-bar" style="width: ${this.getNextLevelProgress()}%"></div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(badge);
    },
    
    // 创建进度条
    createProgressBar: function() {
        const progressBar = document.createElement('div');
        progressBar.className = 'flavor-hunter-progress fixed bottom-0 left-0 right-0 bg-white shadow-lg p-4 z-30';
        progressBar.innerHTML = `
            <div class="max-w-4xl mx-auto">
                <div class="flex items-center justify-between mb-2">
                    <h3 class="text-lg font-bold text-gray-800">风味猎人进度</h3>
                    <button class="btn btn-sm btn-ghost" onclick="this.parentElement.parentElement.parentElement.style.display='none'">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="grid grid-cols-4 gap-4 text-center">
                    <div class="stat-item">
                        <div class="text-2xl font-bold text-blue-500" id="stat-reviews">${this.certificationData.statistics.totalReviews}</div>
                        <div class="text-sm text-gray-600">评价数</div>
                    </div>
                    <div class="stat-item">
                        <div class="text-2xl font-bold text-green-500" id="stat-photos">${this.certificationData.statistics.totalPhotos}</div>
                        <div class="text-sm text-gray-600">照片数</div>
                    </div>
                    <div class="stat-item">
                        <div class="text-2xl font-bold text-yellow-500" id="stat-likes">${this.certificationData.statistics.totalLikes}</div>
                        <div class="text-sm text-gray-600">获赞数</div>
                    </div>
                    <div class="stat-item">
                        <div class="text-2xl font-bold text-purple-500" id="stat-streak">${this.certificationData.statistics.consistencyStreak}</div>
                        <div class="text-sm text-gray-600">连续天数</div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(progressBar);
    },
    
    // 创建成就面板
    createAchievementsPanel: function() {
        const achievementsPanel = document.createElement('div');
        achievementsPanel.className = 'achievements-panel hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center';
        achievementsPanel.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold">我的成就</h2>
                    <button class="btn btn-ghost" onclick="this.closest('.achievements-panel').classList.add('hidden')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-4" id="achievements-grid">
                    ${Object.entries(CertificationConfig.achievements).map(([key, achievement]) => {
                        const isUnlocked = this.certificationData.achievements.includes(key);
                        return `
                            <div class="achievement-card p-4 rounded-lg border-2 ${isUnlocked ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'} text-center">
                                <div class="text-3xl mb-2">${achievement.icon}</div>
                                <h3 class="font-semibold mb-1">${achievement.name}</h3>
                                <p class="text-sm text-gray-600 mb-2">${achievement.description}</p>
                                <div class="text-xs text-gray-500">+${achievement.points}分</div>
                                ${isUnlocked ? '<div class="text-green-500 text-xs mt-1">✓ 已解锁</div>' : '<div class="text-gray-400 text-xs mt-1">未解锁</div>'}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(achievementsPanel);
    },
    
    // 创建挑战面板
    createChallengesPanel: function() {
        const challengesPanel = document.createElement('div');
        challengesPanel.className = 'challenges-panel hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center';
        challengesPanel.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold">每日挑战</h2>
                    <button class="btn btn-ghost" onclick="this.closest('.challenges-panel').classList.add('hidden')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="space-y-4" id="challenges-list">
                    ${Object.entries(CertificationConfig.challenges).map(([key, challenge]) => {
                        const progress = this.getChallengeProgress(key);
                        return `
                            <div class="challenge-item p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <h3 class="font-semibold">${challenge.name}</h3>
                                    <span class="text-sm text-gray-500">+${challenge.points}分</span>
                                </div>
                                <p class="text-sm text-gray-600 mb-3">${challenge.description}</p>
                                <div class="flex justify-between items-center">
                                    <div class="text-xs text-gray-500">${progress.current}/${progress.target}</div>
                                    <div class="w-32 bg-gray-200 rounded-full h-2">
                                        <div class="bg-blue-500 h-2 rounded-full" style="width: ${(progress.current/progress.target)*100}%"></div>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(challengesPanel);
    },
    
    // 创建认证模态框
    createCertificationModal: function() {
        const modal = document.createElement('div');
        modal.className = 'certification-modal hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-2xl font-bold">风味猎人认证</h2>
                    <button class="btn btn-ghost" onclick="FlavorHunterManager.closeCertificationModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="text-center mb-6">
                    <div class="text-6xl mb-4" id="modal-level-icon">${this.getCurrentLevel().icon}</div>
                    <h3 class="text-xl font-bold mb-2" id="modal-level-name">${this.getCurrentLevel().name}</h3>
                    <div class="text-3xl font-bold text-blue-500 mb-2" id="modal-total-points">${this.certificationData.totalPoints}分</div>
                    <div class="w-full bg-gray-200 rounded-full h-3 mb-4">
                        <div class="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500" id="modal-level-progress" style="width: ${this.getNextLevelProgress()}%"></div>
                    </div>
                    <p class="text-gray-600" id="modal-next-level-info">${this.getNextLevelInfo()}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <button class="btn btn-primary" onclick="FlavorHunterManager.openAchievementsPanel()">
                        <i class="fas fa-trophy mr-2"></i>查看成就
                    </button>
                    <button class="btn btn-secondary" onclick="FlavorHunterManager.openChallengesPanel()">
                        <i class="fas fa-flag-checkered mr-2"></i>每日挑战
                    </button>
                </div>
                
                <div class="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 class="font-semibold mb-2">认证状态</h4>
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-600">${this.getCertificationStatusText()}</span>
                        <span class="badge ${this.getCertificationStatusBadge()}">${this.certificationData.certificationStatus}</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div class="bg-green-500 h-2 rounded-full transition-all duration-500" style="width: ${this.certificationData.certificationProgress}%"></div>
                    </div>
                </div>
                
                <div class="text-center">
                    <button class="btn btn-outline" onclick="FlavorHunterManager.applyForCertification()" ${this.canApplyForCertification() ? '' : 'disabled'}>
                        申请认证
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    },
    
    // 开始进度跟踪
    startProgressTracking: function() {
        // 监听用户活动
        this.trackUserActivity();
        
        // 监听评价提交
        this.trackReviewSubmission();
        
        // 监听照片上传
        this.trackPhotoUpload();
        
        // 监听互动行为
        this.trackUserInteractions();
        
        // 每日检查
        this.dailyCheck();
    },
    
    // 跟踪用户活动
    trackUserActivity: function() {
        const userId = AuthManager.getCurrentUser()?.id;
        if (!userId) return;
        
        // 记录每日活跃
        const today = new Date().toDateString();
        const lastActiveDate = this.certificationData.statistics.lastActiveDate;
        
        if (lastActiveDate !== today) {
            this.certificationData.statistics.consistencyStreak++;
            this.certificationData.statistics.lastActiveDate = today;
            
            // 检查连续天数成就
            if (this.certificationData.statistics.consistencyStreak >= 30) {
                this.unlockAchievement('CONSISTENT_HUNTER');
            }
            
            this.saveCertificationData();
            this.updateUI();
        }
    },
    
    // 跟踪评价提交
    trackReviewSubmission: function() {
        document.addEventListener('review-submitted', (e) => {
            const review = e.detail.review;
            
            // 增加评价计数
            this.certificationData.statistics.totalReviews++;
            
            // 检查首次评价成就
            if (this.certificationData.statistics.totalReviews === 1) {
                this.unlockAchievement('FIRST_REVIEW');
            }
            
            // 检查冒险探索者成就（低评分餐厅）
            if (review.rating < 3) {
                this.checkAdventureSeekerAchievement();
            }
            
            // 更新餐厅探索
            this.certificationData.statistics.restaurantsExplored.add(review.restaurantId);
            
            // 更新菜系尝试
            const restaurant = RestaurantManager.getRestaurantById(review.restaurantId);
            if (restaurant && restaurant.cuisine) {
                this.certificationData.statistics.cuisinesTried.add(restaurant.cuisine);
                this.checkCuisineExplorerAchievement();
            }
            
            // 检查本地专家成就
            if (this.certificationData.statistics.restaurantsExplored.size >= 20) {
                this.unlockAchievement('LOCAL_EXPERT');
            }
            
            this.saveCertificationData();
            this.updateUI();
        });
    },
    
    // 跟踪照片上传
    trackPhotoUpload: function() {
        document.addEventListener('photo-uploaded', (e) => {
            this.certificationData.statistics.totalPhotos++;
            
            // 检查摄影大师成就
            if (this.certificationData.statistics.totalPhotos >= 50) {
                this.unlockAchievement('PHOTO_MASTER');
            }
            
            this.saveCertificationData();
            this.updateUI();
        });
    },
    
    // 跟踪用户互动
    trackUserInteractions: function() {
        document.addEventListener('review-liked', (e) => {
            this.certificationData.statistics.totalLikes++;
            
            // 检查社交达人成就
            if (this.certificationData.statistics.totalLikes >= 100) {
                this.unlockAchievement('SOCIAL_BUTTERFLY');
            }
            
            this.saveCertificationData();
            this.updateUI();
        });
        
        document.addEventListener('review-marked-helpful', (e) => {
            this.certificationData.statistics.totalHelpfulVotes++;
            
            // 检查优质评价者成就
            if (this.certificationData.statistics.totalHelpfulVotes >= 50) {
                this.unlockAchievement('QUALITY_REVIEWER');
            }
            
            this.saveCertificationData();
            this.updateUI();
        });
    },
    
    // 解锁成就
    unlockAchievement: function(achievementKey) {
        if (this.certificationData.achievements.includes(achievementKey)) {
            return; // 已经解锁
        }
        
        const achievement = CertificationConfig.achievements[achievementKey];
        if (!achievement) return;
        
        this.certificationData.achievements.push(achievementKey);
        this.certificationData.totalPoints += achievement.points;
        
        // 显示成就解锁通知
        this.showAchievementNotification(achievement);
        
        // 检查等级提升
        this.checkLevelUp();
        
        this.saveCertificationData();
        this.updateUI();
    },
    
    // 显示成就通知
    showAchievementNotification: function(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification fixed top-4 right-4 bg-white rounded-lg shadow-lg p-4 z-50 max-w-sm';
        notification.innerHTML = `
            <div class="flex items-center">
                <div class="text-3xl mr-3">${achievement.icon}</div>
                <div>
                    <h4 class="font-bold text-green-600">成就解锁！</h4>
                    <p class="text-sm text-gray-600">${achievement.name}</p>
                    <p class="text-xs text-gray-500">${achievement.description}</p>
                    <p class="text-sm font-semibold text-blue-500">+${achievement.points}分</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 添加动画效果
        notification.style.transform = 'translateX(400px)';
        notification.style.transition = 'transform 0.5s ease';
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // 自动移除
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.transform = 'translateX(400px)';
                setTimeout(() => notification.remove(), 500);
            }
        }, 5000);
    },
    
    // 检查等级提升
    checkLevelUp: function() {
        const currentLevel = this.certificationData.level;
        let newLevel = currentLevel;
        
        // 从低到高检查等级
        const levels = Object.keys(CertificationConfig.levels);
        for (let i = levels.length - 1; i >= 0; i--) {
            const levelKey = levels[i];
            const level = CertificationConfig.levels[levelKey];
            
            if (this.certificationData.totalPoints >= level.minScore) {
                newLevel = levelKey;
                break;
            }
        }
        
        if (newLevel !== currentLevel) {
            this.certificationData.level = newLevel;
            this.showLevelUpNotification(CertificationConfig.levels[newLevel]);
        }
    },
    
    // 显示等级提升通知
    showLevelUpNotification: function(level) {
        const notification = document.createElement('div');
        notification.className = 'level-up-notification fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center';
        notification.innerHTML = `
            <div class="bg-white rounded-lg p-8 text-center max-w-md mx-4">
                <div class="text-6xl mb-4">🎉</div>
                <h2 class="text-2xl font-bold text-gray-800 mb-2">恭喜升级！</h2>
                <div class="text-4xl mb-2">${level.icon}</div>
                <h3 class="text-xl font-bold mb-4" style="color: ${level.color}">${level.name}</h3>
                <p class="text-gray-600 mb-6">您已成功晋升为${level.name}！继续探索更多美食世界吧！</p>
                <button class="btn btn-primary" onclick="this.closest('.level-up-notification').remove()">继续探索</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 添加动画效果
        const content = notification.querySelector('.bg-white');
        content.style.transform = 'scale(0.5)';
        content.style.transition = 'transform 0.5s ease';
        
        setTimeout(() => {
            content.style.transform = 'scale(1)';
        }, 100);
    },
    
    // 获取当前等级
    getCurrentLevel: function() {
        return CertificationConfig.levels[this.certificationData.level] || CertificationConfig.levels.NOVICE;
    },
    
    // 获取下一等级进度
    getNextLevelProgress: function() {
        const levels = Object.keys(CertificationConfig.levels);
        const currentLevelIndex = levels.indexOf(this.certificationData.level);
        
        if (currentLevelIndex >= levels.length - 1) {
            return 100; // 最高等级
        }
        
        const currentLevel = CertificationConfig.levels[this.certificationData.level];
        const nextLevel = CertificationConfig.levels[levels[currentLevelIndex + 1]];
        
        const progress = ((this.certificationData.totalPoints - currentLevel.minScore) / 
                         (nextLevel.minScore - currentLevel.minScore)) * 100;
        
        return Math.min(100, Math.max(0, progress));
    },
    
    // 获取下一等级信息
    getNextLevelInfo: function() {
        const levels = Object.keys(CertificationConfig.levels);
        const currentLevelIndex = levels.indexOf(this.certificationData.level);
        
        if (currentLevelIndex >= levels.length - 1) {
            return '您已达到最高等级！';
        }
        
        const nextLevel = CertificationConfig.levels[levels[currentLevelIndex + 1]];
        const remainingPoints = nextLevel.minScore - this.certificationData.totalPoints;
        
        return `还需${remainingPoints}分升级到${nextLevel.name}`;
    },
    
    // 获取认证状态文本
    getCertificationStatusText: function() {
        switch (this.certificationData.certificationStatus) {
            case 'CERTIFIED':
                return '您已获得风味猎人认证！';
            case 'PENDING':
                return '认证申请审核中...';
            case 'REJECTED':
                return '认证申请被拒绝';
            default:
                return '尚未获得认证';
        }
    },
    
    // 获取认证状态徽章
    getCertificationStatusBadge: function() {
        switch (this.certificationData.certificationStatus) {
            case 'CERTIFIED':
                return 'badge-success';
            case 'PENDING':
                return 'badge-warning';
            case 'REJECTED':
                return 'badge-error';
            default:
                return 'badge-ghost';
        }
    },
    
    // 是否可以申请认证
    canApplyForCertification: function() {
        const requirements = CertificationConfig.certificationRequirements;
        const stats = this.certificationData.statistics;
        
        return stats.totalReviews >= requirements.minReviews &&
               stats.totalPhotos >= requirements.minPhotos &&
               stats.totalHelpfulVotes >= requirements.minHelpfulVotes &&
               stats.consistencyStreak >= requirements.minConsistencyDays &&
               stats.reportedReviews <= requirements.maxReportedReviews &&
               this.certificationData.certificationStatus === 'NOT_CERTIFIED';
    },
    
    // 申请认证
    applyForCertification: function() {
        if (!this.canApplyForCertification()) {
            showToast('您还不符合认证条件', 'warning');
            return;
        }
        
        this.certificationData.certificationStatus = 'PENDING';
        this.saveCertificationData();
        this.updateUI();
        
        showToast('认证申请已提交，请等待审核', 'info');
        
        // 模拟审核过程
        setTimeout(() => {
            this.certificationData.certificationStatus = 'CERTIFIED';
            this.certificationData.certificationProgress = 100;
            this.saveCertificationData();
            this.updateUI();
            
            showToast('恭喜！您已获得风味猎人认证！', 'success');
            this.showCertificationCelebration();
        }, 5000);
    },
    
    // 显示认证庆祝
    showCertificationCelebration: function() {
        const celebration = document.createElement('div');
        celebration.className = 'certification-celebration fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center';
        celebration.innerHTML = `
            <div class="bg-white rounded-lg p-8 text-center max-w-md mx-4">
                <div class="text-6xl mb-4">🏆</div>
                <h2 class="text-2xl font-bold text-gray-800 mb-2">认证成功！</h2>
                <h3 class="text-xl font-bold text-green-500 mb-4">风味猎人</h3>
                <p class="text-gray-600 mb-6">恭喜您获得官方认证！您现在是真正的风味猎人了！</p>
                <div class="bg-green-50 rounded-lg p-4 mb-4">
                    <p class="text-sm text-green-700">作为认证猎人，您将获得：</p>
                    <ul class="text-xs text-green-600 mt-2 space-y-1">
                        <li>• 专属认证徽章</li>
                        <li>• 评价权重提升</li>
                        <li>• 优先推荐展示</li>
                        <li>• 参与官方活动资格</li>
                    </ul>
                </div>
                <button class="btn btn-primary" onclick="this.closest('.certification-celebration').remove()">开始探索</button>
            </div>
        `;
        
        document.body.appendChild(celebration);
    },
    
    // 每日检查
    dailyCheck: function() {
        const now = new Date();
        const lastCheck = localStorage.getItem('lastDailyCheck');
        
        if (!lastCheck || new Date(lastCheck).toDateString() !== now.toDateString()) {
            this.checkDailyChallenges();
            this.resetDailyChallenges();
            localStorage.setItem('lastDailyCheck', now.toISOString());
        }
    },
    
    // 检查每日挑战
    checkDailyChallenges: function() {
        Object.entries(CertificationConfig.challenges).forEach(([key, challenge]) => {
            if (challenge.frequency === 'daily') {
                const progress = this.getChallengeProgress(key);
                if (progress.current >= progress.target) {
                    this.completeChallenge(key);
                }
            }
        });
    },
    
    // 重置每日挑战
    resetDailyChallenges: function() {
        Object.keys(CertificationConfig.challenges).forEach(key => {
            const challenge = CertificationConfig.challenges[key];
            if (challenge.frequency === 'daily') {
                if (!this.certificationData.challenges[key]) {
                    this.certificationData.challenges[key] = { current: 0, completed: false };
                } else {
                    this.certificationData.challenges[key].current = 0;
                    this.certificationData.challenges[key].completed = false;
                }
            }
        });
    },
    
    // 获取挑战进度
    getChallengeProgress: function(challengeKey) {
        const challenge = CertificationConfig.challenges[challengeKey];
        if (!challenge) return { current: 0, target: 1 };
        
        const progress = this.certificationData.challenges[challengeKey] || { current: 0, completed: false };
        
        let target = 1;
        switch (challengeKey) {
            case 'DAILY_LOGIN':
                target = 1;
                break;
            case 'WEEKLY_REVIEW':
                target = 3;
                break;
            case 'MONTHLY_EXPLORATION':
                target = 5;
                break;
            case 'SEASONAL_SPECIAL':
                target = 2;
                break;
        }
        
        return { current: progress.current, target: target };
    },
    
    // 完成挑战
    completeChallenge: function(challengeKey) {
        const challenge = CertificationConfig.challenges[challengeKey];
        if (!challenge) return;
        
        if (!this.certificationData.challenges[challengeKey]) {
            this.certificationData.challenges[challengeKey] = { current: 0, completed: false };
        }
        
        if (!this.certificationData.challenges[challengeKey].completed) {
            this.certificationData.challenges[challengeKey].completed = true;
            this.certificationData.totalPoints += challenge.points;
            
            showToast(`挑战完成：${challenge.name} +${challenge.points}分`, 'success');
            
            this.checkLevelUp();
            this.saveCertificationData();
            this.updateUI();
        }
    },
    
    // 检查菜系探索者成就
    checkCuisineExplorerAchievement: function() {
        if (this.certificationData.statistics.cuisinesTried.size >= 10) {
            this.unlockAchievement('TASTE_EXPLORER');
        }
    },
    
    // 检查冒险探索者成就
    checkAdventureSeekerAchievement: function() {
        // 这里需要跟踪低评分餐厅的评价数量
        // 简化实现：假设用户有冒险精神
        this.unlockAchievement('ADVENTURE_SEEKER');
    },
    
    // 更新UI
    updateUI: function() {
        // 更新徽章
        const badgeIcon = document.getElementById('hunter-level-icon');
        const badgeName = document.getElementById('hunter-level-name');
        const badgePoints = document.getElementById('hunter-points');
        const levelProgressBar = document.getElementById('level-progress-bar');
        
        if (badgeIcon) badgeIcon.textContent = this.getCurrentLevel().icon;
        if (badgeName) badgeName.textContent = this.getCurrentLevel().name;
        if (badgePoints) badgePoints.textContent = `${this.certificationData.totalPoints}分`;
        if (levelProgressBar) levelProgressBar.style.width = `${this.getNextLevelProgress()}%`;
        
        // 更新统计数据
        const statReviews = document.getElementById('stat-reviews');
        const statPhotos = document.getElementById('stat-photos');
        const statLikes = document.getElementById('stat-likes');
        const statStreak = document.getElementById('stat-streak');
        
        if (statReviews) statReviews.textContent = this.certificationData.statistics.totalReviews;
        if (statPhotos) statPhotos.textContent = this.certificationData.statistics.totalPhotos;
        if (statLikes) statLikes.textContent = this.certificationData.statistics.totalLikes;
        if (statStreak) statStreak.textContent = this.certificationData.statistics.consistencyStreak;
    },
    
    // 打开认证模态框
    openCertificationModal: function() {
        document.querySelector('.certification-modal').classList.remove('hidden');
        this.updateModalUI();
    },
    
    // 关闭认证模态框
    closeCertificationModal: function() {
        document.querySelector('.certification-modal').classList.add('hidden');
    },
    
    // 打开成就面板
    openAchievementsPanel: function() {
        document.querySelector('.achievements-panel').classList.remove('hidden');
    },
    
    // 打开挑战面板
    openChallengesPanel: function() {
        document.querySelector('.challenges-panel').classList.remove('hidden');
    },
    
    // 显示猎人主页
    showProfile: function() {
        console.log('显示风味猎人主页');
        this.openCertificationModal();
    },
    
    // 更新模态框UI
    updateModalUI: function() {
        const modalIcon = document.getElementById('modal-level-icon');
        const modalName = document.getElementById('modal-level-name');
        const modalPoints = document.getElementById('modal-total-points');
        const modalProgress = document.getElementById('modal-level-progress');
        const modalNextLevel = document.getElementById('modal-next-level-info');
        
        if (modalIcon) modalIcon.textContent = this.getCurrentLevel().icon;
        if (modalName) modalName.textContent = this.getCurrentLevel().name;
        if (modalPoints) modalPoints.textContent = `${this.certificationData.totalPoints}分`;
        if (modalProgress) modalProgress.style.width = `${this.getNextLevelProgress()}%`;
        if (modalNextLevel) modalNextLevel.textContent = this.getNextLevelInfo();
    },
    
    // 设置认证事件
    setupCertificationEvents: function() {
        // 监听用户登录
        document.addEventListener('user-logged-in', () => {
            this.loadUserCertificationData();
            this.updateUI();
        });
        
        // 监听用户登出
        document.addEventListener('user-logged-out', () => {
            this.certificationData = this.getDefaultCertificationData();
        });
    }
};

// 全局函数
window.FlavorHunterManager = FlavorHunterManager;

// 初始化认证系统
document.addEventListener('DOMContentLoaded', () => {
    if (AuthManager.getCurrentUser()) {
        FlavorHunterManager.init();
    }
});

// 监听用户登录事件
document.addEventListener('user-logged-in', () => {
    FlavorHunterManager.init();
});