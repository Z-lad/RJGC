// 风味寻踪 - 主应用逻辑
// Taste Trekker - Main Application Logic

// 全局状态管理
const AppState = {
    currentUser: null,
    currentLocation: null,
    recommendations: [],
    restaurants: [],
    categories: [],
    userLists: [],
    currentPage: 'home',
    isLoading: false,
    filters: {
        cuisine: '',
        price: '',
        rating: '',
        distance: '',
        dietary: []
    }
};

// 模拟数据
const MockData = {
    users: [
        {
            id: 1,
            username: '美食探索者',
            email: 'foodie@example.com',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
            isHunter: false,
            preferences: {
                cuisines: ['川菜', '粤菜'],
                priceRange: 'medium',
                dietaryRestrictions: [],
                favoriteRestaurants: [1, 3, 5]
            },
            lists: [1, 2],
            reviews: 15,
            photos: 23,
            followers: 128,
            following: 89
        },
        {
            id: 2,
            username: '北京老炮儿',
            email: 'beijing@example.com',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
            isHunter: true,
            hunterLevel: 'gold',
            hunterBadge: '金牌风味猎人',
            preferences: {
                cuisines: ['京菜', '鲁菜'],
                priceRange: 'high',
                dietaryRestrictions: [],
                favoriteRestaurants: [2, 4, 6, 8]
            },
            lists: [3, 4, 5],
            reviews: 42,
            photos: 67,
            followers: 523,
            following: 156
        },
        {
            id: 3,
            username: '川菜达人',
            email: 'sichuan@example.com',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
            isHunter: true,
            hunterLevel: 'silver',
            hunterBadge: '银牌风味猎人',
            preferences: {
                cuisines: ['川菜', '湘菜'],
                priceRange: 'medium',
                dietaryRestrictions: [],
                favoriteRestaurants: [2, 7, 12]
            },
            lists: [6, 7],
            reviews: 28,
            photos: 45,
            followers: 234,
            following: 89
        },
        {
            id: 4,
            username: '粤菜小王子',
            email: 'cantonese@example.com',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
            isHunter: true,
            hunterLevel: 'bronze',
            hunterBadge: '铜牌风味猎人',
            preferences: {
                cuisines: ['粤菜', '茶餐厅'],
                priceRange: 'high',
                dietaryRestrictions: [],
                favoriteRestaurants: [3, 9, 15]
            },
            lists: [8, 9],
            reviews: 19,
            photos: 32,
            followers: 156,
            following: 67
        },
        {
            id: 5,
            username: '美食摄影师',
            email: 'foodphoto@example.com',
            avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
            isHunter: false,
            preferences: {
                cuisines: ['江浙菜', '日本料理'],
                priceRange: 'high',
                dietaryRestrictions: [],
                favoriteRestaurants: [5, 11, 16, 18]
            },
            lists: [10],
            reviews: 35,
            photos: 78,
            followers: 445,
            following: 123
        }
    ],
    
    restaurants: [
        {
            id: 1,
            name: '老北京炸酱面馆',
            description: '传承三代的正宗老北京炸酱面，采用传统工艺制作，味道地道正宗',
            image: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400&h=300&fit=crop',
            cuisine: '京菜',
            priceRange: '¥20-40',
            rating: 4.8,
            reviewCount: 156,
            location: '东城区南锣鼓巷',
            coordinates: [116.403, 39.929],
            phone: '010-12345678',
            hours: '10:00-22:00',
            features: ['传统手工', '历史悠久', '本地人推荐'],
            dishes: [
                { name: '炸酱面', price: 28, image: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=200&h=150&fit=crop' },
                { name: '豆汁', price: 8, image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=200&h=150&fit=crop' }
            ],
            culturalStory: '这家面馆创立于1952年，见证了北京城的变迁，每一碗面都承载着老北京的味道记忆。',
            certifiedBy: [2],
            isRecommended: true
        },
        {
            id: 2,
            name: '蜀香川菜馆',
            description: '正宗川菜，麻辣鲜香，由四川名厨主理',
            image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300&fit=crop',
            cuisine: '川菜',
            priceRange: '¥60-120',
            rating: 4.6,
            reviewCount: 89,
            location: '朝阳区三里屯',
            coordinates: [116.447, 39.936],
            phone: '010-87654321',
            hours: '11:00-23:00',
            features: ['正宗川菜', '麻辣口味', '环境优雅'],
            dishes: [
                { name: '麻婆豆腐', price: 38, image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=200&h=150&fit=crop' },
                { name: '水煮鱼', price: 88, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&h=150&fit=crop' }
            ],
            culturalStory: '川菜历史悠久，以麻辣鲜香著称，体现了四川人热情奔放的性格。',
            certifiedBy: [],
            isRecommended: true
        },
        {
            id: 3,
            name: '粤味轩茶餐厅',
            description: '正宗粤菜，点心精美，环境典雅',
            image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=400&h=300&fit=crop',
            cuisine: '粤菜',
            priceRange: '¥80-150',
            rating: 4.7,
            reviewCount: 203,
            location: '西城区金融街',
            coordinates: [116.357, 39.907],
            phone: '010-11223344',
            hours: '07:00-22:00',
            features: ['早茶', '点心', '粤菜精品'],
            dishes: [
                { name: '虾饺', price: 28, image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=200&h=150&fit=crop' },
                { name: '叉烧包', price: 18, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=150&fit=crop' }
            ],
            culturalStory: '粤菜注重原味，制作工艺精细，体现了岭南文化的精致与包容。',
            certifiedBy: [],
            isRecommended: false
        },
        {
            id: 4,
            name: '兰州正宗牛肉面',
            description: '一清二白三红四绿五黄，正宗兰州味道',
            image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400&h=300&fit=crop',
            cuisine: '西北菜',
            priceRange: '¥15-25',
            rating: 4.5,
            reviewCount: 78,
            location: '海淀区中关村',
            coordinates: [116.317, 39.984],
            phone: '010-55667788',
            hours: '06:30-22:00',
            features: ['清真', '手工拉面', '汤清味美'],
            dishes: [
                { name: '牛肉面', price: 18, image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=200&h=150&fit=crop' },
                { name: '酱牛肉', price: 35, image: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=200&h=150&fit=crop' }
            ],
            culturalStory: '兰州牛肉面有200多年历史，是中国传统面食文化的代表。',
            certifiedBy: [],
            isRecommended: true
        },
        {
            id: 5,
            name: '江南小笼包',
            description: '皮薄馅大，汤汁鲜美，正宗江南风味',
            image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=300&fit=crop',
            cuisine: '江浙菜',
            priceRange: '¥25-45',
            rating: 4.9,
            reviewCount: 234,
            location: '东城区王府井',
            coordinates: [116.413, 39.909],
            phone: '010-99887766',
            hours: '08:00-21:00',
            features: ['手工制作', '汤汁丰富', '皮薄馅嫩'],
            dishes: [
                { name: '小笼包', price: 28, image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&h=150&fit=crop' },
                { name: '蟹粉小笼', price: 45, image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&h=150&fit=crop' }
            ],
            culturalStory: '小笼包起源于江南，制作工艺精细，体现了江南人的细腻与讲究。',
            certifiedBy: [2],
            isRecommended: true
        },
        {
            id: 6,
            name: '湘味人家',
            description: '正宗湖南菜，香辣过瘾，口味地道',
            image: 'https://images.unsplash.com/photo-1583224994076-ae951d019af7?w=400&h=300&fit=crop',
            cuisine: '湘菜',
            priceRange: '¥40-80',
            rating: 4.4,
            reviewCount: 167,
            location: '海淀区五道口',
            coordinates: [116.333, 39.992],
            phone: '010-22334455',
            hours: '11:00-22:00',
            features: ['香辣口味', '湖南特色', '家常风味'],
            dishes: [
                { name: '剁椒鱼头', price: 68, image: 'https://images.unsplash.com/photo-1583224994076-ae951d019af7?w=200&h=150&fit=crop' },
                { name: '毛氏红烧肉', price: 48, image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=200&h=150&fit=crop' }
            ],
            culturalStory: '湘菜以香辣著称，体现了湖南人热情豪爽的性格和对生活的热爱。',
            certifiedBy: [3],
            isRecommended: true
        },
        {
            id: 7,
            name: '川香麻辣烫',
            description: '正宗四川麻辣烫，麻辣鲜香，食材新鲜',
            image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop',
            cuisine: '川菜',
            priceRange: '¥15-35',
            rating: 4.3,
            reviewCount: 289,
            location: '朝阳区望京',
            coordinates: [116.481, 39.994],
            phone: '010-66778899',
            hours: '10:30-23:30',
            features: ['自选食材', '麻辣鲜香', '价格实惠'],
            dishes: [
                { name: '经典麻辣烫', price: 25, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&h=150&fit=crop' },
                { name: '麻辣拌', price: 22, image: 'https://images.unsplash.com/photo-1583224994076-ae951d019af7?w=200&h=150&fit=crop' }
            ],
            culturalStory: '麻辣烫源自四川，是川渝地区最具代表性的街头美食之一。',
            certifiedBy: [],
            isRecommended: false
        },
        {
            id: 8,
            name: '鲁菜人家',
            description: '传统鲁菜，工艺精湛，口味纯正',
            image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=300&fit=crop',
            cuisine: '鲁菜',
            priceRange: '¥80-150',
            rating: 4.5,
            reviewCount: 134,
            location: '西城区西单',
            coordinates: [116.375, 39.907],
            phone: '010-77889900',
            hours: '11:00-21:30',
            features: ['传统工艺', '历史悠久', '口味纯正'],
            dishes: [
                { name: '糖醋鲤鱼', price: 88, image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=200&h=150&fit=crop' },
                { name: '九转大肠', price: 68, image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=200&h=150&fit=crop' }
            ],
            culturalStory: '鲁菜是中国传统四大菜系之一，以工艺精湛、口味纯正著称。',
            certifiedBy: [],
            isRecommended: true
        },
        {
            id: 9,
            name: '东北饺子王',
            description: '正宗东北饺子，皮薄馅大，味道鲜美',
            image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=400&h=300&fit=crop',
            cuisine: '东北菜',
            priceRange: '¥20-50',
            rating: 4.6,
            reviewCount: 198,
            location: '丰台区方庄',
            coordinates: [116.433, 39.859],
            phone: '010-88990011',
            hours: '09:00-21:00',
            features: ['手工制作', '皮薄馅大', '品种丰富'],
            dishes: [
                { name: '三鲜饺子', price: 28, image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=200&h=150&fit=crop' },
                { name: '酸菜饺子', price: 26, image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=200&h=150&fit=crop' }
            ],
            culturalStory: '饺子是东北人过年必备的美食，承载着浓浓的乡情和家的温暖。',
            certifiedBy: [],
            isRecommended: false
        },
        {
            id: 10,
            name: '日式料理亭',
            description: '正宗日式料理，新鲜食材，精致摆盘',
            image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop',
            cuisine: '日本料理',
            priceRange: '¥120-300',
            rating: 4.7,
            reviewCount: 87,
            location: '朝阳区国贸',
            coordinates: [116.458, 39.909],
            phone: '010-99001122',
            hours: '11:30-14:00, 17:30-22:00',
            features: ['新鲜食材', '精致摆盘', '正宗口味'],
            dishes: [
                { name: '三文鱼刺身', price: 88, image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=200&h=150&fit=crop' },
                { name: '天妇罗', price: 68, image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=200&h=150&fit=crop' }
            ],
            culturalStory: '日式料理注重食材的新鲜和季节性，体现了日本人对自然的敬畏。',
            certifiedBy: [],
            isRecommended: true
        },
        {
            id: 11,
            name: '韩国烧烤店',
            description: '正宗韩式烧烤，肉质鲜美，配菜丰富',
            image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300&fit=crop',
            cuisine: '韩国料理',
            priceRange: '¥80-180',
            rating: 4.4,
            reviewCount: 156,
            location: '海淀区五道口',
            coordinates: [116.335, 39.991],
            phone: '010-10112233',
            hours: '11:00-23:00',
            features: ['正宗韩式', '肉质鲜美', '配菜丰富'],
            dishes: [
                { name: '韩式烤牛肉', price: 98, image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=200&h=150&fit=crop' },
                { name: '石锅拌饭', price: 38, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&h=150&fit=crop' }
            ],
            culturalStory: '韩式烧烤注重肉质的鲜美和配菜的搭配，体现了韩国人的热情好客。',
            certifiedBy: [],
            isRecommended: false
        },
        {
            id: 12,
            name: '泰式风味馆',
            description: '正宗泰式料理，酸辣开胃，香料丰富',
            image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=300&fit=crop',
            cuisine: '泰国菜',
            priceRange: '¥60-120',
            rating: 4.3,
            reviewCount: 123,
            location: '朝阳区三里屯',
            coordinates: [116.445, 39.935],
            phone: '010-21223344',
            hours: '11:00-22:30',
            features: ['酸辣口味', '香料丰富', '正宗泰式'],
            dishes: [
                { name: '冬阴功汤', price: 48, image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=200&h=150&fit=crop' },
                { name: '泰式炒河粉', price: 38, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&h=150&fit=crop' }
            ],
            culturalStory: '泰式料理以酸辣口味著称，使用丰富的香料，体现了东南亚热带风情。',
            certifiedBy: [],
            isRecommended: true
        }
    ],
    
    categories: [
        { id: 1, name: '川菜', icon: '🌶️', color: 'red', count: 45 },
        { id: 2, name: '粤菜', icon: '🥟', color: 'orange', count: 38 },
        { id: 3, name: '京菜', icon: '🦆', color: 'yellow', count: 32 },
        { id: 4, name: '江浙菜', icon: '🦐', color: 'green', count: 28 },
        { id: 5, name: '湘菜', icon: '🌶️', color: 'red', count: 25 },
        { id: 6, name: '鲁菜', icon: '🐟', color: 'blue', count: 22 },
        { id: 7, name: '西北菜', icon: '🍜', color: 'purple', count: 20 },
        { id: 8, name: '东北菜', icon: '🥬', color: 'indigo', count: 18 }
    ],
    
    userLists: [
        {
            id: 1,
            name: '我的收藏',
            description: '收藏的美食餐厅',
            userId: 1,
            restaurants: [1, 3, 5],
            isPublic: false,
            createdAt: '2024-01-15'
        },
        {
            id: 2,
            name: '北京必吃榜',
            description: '来北京必须尝试的美食',
            userId: 2,
            restaurants: [1, 4, 5],
            isPublic: true,
            createdAt: '2024-01-20'
        }
    ],
    
    reviews: [
        {
            id: 1,
            restaurantId: 1,
            userId: 1,
            rating: 5,
            comment: '炸酱面非常正宗，面条劲道，炸酱香浓，环境也很有老北京的味道！',
            photos: ['https://images.unsplash.com/photo-1555126634-323283e090fa?w=300&h=200&fit=crop'],
            createdAt: '2024-01-10'
        },
        {
            id: 2,
            restaurantId: 2,
            userId: 2,
            rating: 4,
            comment: '川菜很正宗，麻婆豆腐的味道很地道，就是稍微有点咸。',
            photos: [],
            createdAt: '2024-01-12'
        },
        {
            id: 3,
            restaurantId: 6,
            userId: 3,
            rating: 5,
            comment: '湘菜真的太棒了！剁椒鱼头鲜美无比，辣得过瘾，完全停不下来。服务态度也很好，会再来的！',
            photos: ['https://images.unsplash.com/photo-1583224994076-ae951d019af7?w=300&h=200&fit=crop'],
            createdAt: '2024-01-13'
        },
        {
            id: 4,
            restaurantId: 7,
            userId: 4,
            rating: 4,
            comment: '麻辣烫很香，食材新鲜，汤底味道浓郁。价格也很实惠，是学生党的好选择！',
            photos: [],
            createdAt: '2024-01-12'
        },
        {
            id: 5,
            restaurantId: 8,
            userId: 5,
            rating: 5,
            comment: '鲁菜真的很精致！糖醋鲤鱼造型美观，味道酸甜适中，九转大肠也很有特色，推荐！',
            photos: ['https://images.unsplash.com/photo-1547592180-85f173990554?w=300&h=200&fit=crop'],
            createdAt: '2024-01-11'
        },
        {
            id: 6,
            restaurantId: 10,
            userId: 1,
            rating: 5,
            comment: '日式料理真的很棒！三文鱼刺身新鲜肥美，天妇罗炸得很脆，摆盘也很精美，下次还会来！',
            photos: ['https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300&h=200&fit=crop'],
            createdAt: '2024-01-10'
        },
        {
            id: 7,
            restaurantId: 12,
            userId: 2,
            rating: 4,
            comment: '泰式料理很正宗！冬阴功汤酸辣开胃，炒河粉味道也很好，香料用得恰到好处。',
            photos: [],
            createdAt: '2024-01-09'
        },
        {
            id: 8,
            restaurantId: 9,
            userId: 3,
            rating: 5,
            comment: '东北饺子真的很好吃！皮薄馅大，三鲜饺子和酸菜饺子都很有特色，很有家的味道！',
            photos: ['https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=300&h=200&fit=crop'],
            createdAt: '2024-01-08'
        }
    ]
};

// 初始化应用
function initializeApp() {
    console.log('🚀 初始化风味寻踪应用...');
    
    // 检查用户登录状态
    checkAuthStatus();
    
    // 获取用户位置
    getUserLocation();
    
    // 加载初始数据
    loadInitialData();
    
    // 设置事件监听器
    setupEventListeners();
    
    // 初始化页面
    initializePage();
    
    // 初始化地图模块
    initMaps();
    
    // 初始化各个模块
    initModules();
    
    // 添加餐厅卡片点击效果
    addCardClickEffects();
    
    // 绑定探索附近按钮事件
    const exploreBtn = document.getElementById('exploreNearbyBtn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', exploreNearby);
    }
    
    console.log('✅ 应用初始化完成');
}

// 初始化各个模块
function initModules() {
    console.log('🔧 初始化各个模块...');
    
    // 初始化认证模块
    initAuth();
    
    // 初始化推荐模块
    initRecommendations();
    
    // 初始化餐厅模块
    initRestaurants();
    
    // 初始化评论模块
    initReviews();
    
    // 初始化收藏模块
    initCollections();
    
    // 初始化UX模块
    initUX();
    
    // 初始化风味猎人模块
    initFlavorHunter();
    
    console.log('🚀 模块初始化完成');
}

// 初始化认证模块
function initAuth() {
    console.log('🔐 初始化认证模块...');
    // 认证模块初始化逻辑
}

// 初始化推荐模块
function initRecommendations() {
    console.log('🎯 初始化推荐模块...');
    // 推荐模块初始化逻辑
}

// 初始化餐厅模块
function initRestaurants() {
    console.log('🏪 初始化餐厅模块...');
    // 餐厅模块初始化逻辑
}

// 初始化评论模块
function initReviews() {
    console.log('💬 初始化评论模块...');
    // 评论模块初始化逻辑
}

// 初始化收藏模块
function initCollections() {
    console.log('📋 初始化收藏模块...');
    // 收藏模块初始化逻辑
}

// 初始化UX模块
function initUX() {
    console.log('🎨 初始化UX模块...');
    // UX模块初始化逻辑
}

// 初始化风味猎人模块
function initFlavorHunter() {
    console.log('🏆 初始化风味猎人模块...');
    // 风味猎人模块初始化逻辑
}

// 检查用户认证状态
function checkAuthStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        AppState.currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
}

// 获取用户位置
function getUserLocation() {
    console.log('📍 开始获取用户位置...');
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                AppState.userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                AppState.currentLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                console.log('📍 获取用户位置成功:', AppState.userLocation);
                
                // 更新位置显示
                updateLocationDisplay();
            },
            (error) => {
                console.log('📍 获取位置失败，使用默认位置:', error.message);
                AppState.currentLocation = {
                    latitude: 39.9042,
                    longitude: 116.4074
                };
                AppState.userLocation = {
                    lat: 39.9042,
                    lng: 116.4074
                };
                // 即使使用默认位置，也更新显示
                updateLocationDisplay();
            }
        );
    } else {
        console.log('📍 浏览器不支持定位，使用默认位置');
        AppState.currentLocation = {
            latitude: 39.9042,
            longitude: 116.4074
        };
        AppState.userLocation = {
            lat: 39.9042,
            lng: 116.4074
        };
        // 即使使用默认位置，也更新显示
        updateLocationDisplay();
    }
}

// 加载初始数据
function loadInitialData() {
    console.log('📊 加载初始数据...');
    
    // 加载餐厅数据
    AppState.restaurants = MockData.restaurants;
    
    // 加载分类数据
    AppState.categories = MockData.categories;
    
    // 加载用户清单
    AppState.userLists = MockData.userLists;
    
    // 生成推荐
    generateRecommendations();
}

// 生成个性化推荐
function generateRecommendations() {
    console.log('🎯 生成个性化推荐...');
    
    let recommendations = [...AppState.restaurants];
    
    // 如果用户已登录，根据偏好筛选
    if (AppState.currentUser) {
        const userPrefs = AppState.currentUser.preferences;
        if (userPrefs.cuisines && userPrefs.cuisines.length > 0) {
            recommendations = recommendations.filter(restaurant => 
                userPrefs.cuisines.includes(restaurant.cuisine)
            );
        }
    }
    
    // 优先显示推荐餐厅
    recommendations.sort((a, b) => {
        if (a.isRecommended && !b.isRecommended) return -1;
        if (!a.isRecommended && b.isRecommended) return 1;
        return b.rating - a.rating;
    });
    
    AppState.recommendations = recommendations.slice(0, 6);
}

// 设置事件监听器
function setupEventListeners() {
    // 搜索功能
    const mainSearch = document.getElementById('mainSearch');
    if (mainSearch) {
        mainSearch.addEventListener('input', debounce(handleSearch, 300));
        mainSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch(e.target.value);
            }
        });
    }
    
    // 位置显示点击事件（立即绑定，不管位置是否获取成功）
    const locationElement = document.querySelector('.location-display');
    if (locationElement) {
        locationElement.classList.add('cursor-pointer');
        locationElement.onclick = () => showLocationInfo();
    }
    
    // 底部导航
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            switchPage(page);
        });
    });
    
    // 登录注册按钮
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    if (loginBtn) loginBtn.addEventListener('click', () => showAuthModal('login'));
    if (registerBtn) registerBtn.addEventListener('click', () => showAuthModal('register'));
    
    // 加载更多按钮
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreRecommendations);
    }
    
    // 风味猎人按钮
    const hunterBtn = document.getElementById('hunterBtn');
    if (hunterBtn) {
        hunterBtn.addEventListener('click', () => {
            if (AppState.currentUser) {
                showHunterApplication();
            } else {
                showAuthModal('login');
            }
        });
    }
    
    // 窗口大小改变时重新渲染
    window.addEventListener('resize', debounce(() => {
        if (AppState.currentPage === 'map') {
            initializeMap();
        }
    }, 250));
}

// 处理搜索
function handleSearch(query) {
    if (!query || query.trim() === '') {
        renderRecommendations();
        return;
    }
    
    const searchTerm = query.toLowerCase().trim();
    const results = AppState.restaurants.filter(restaurant => 
        restaurant.name.toLowerCase().includes(searchTerm) ||
        restaurant.cuisine.toLowerCase().includes(searchTerm) ||
        restaurant.description.toLowerCase().includes(searchTerm) ||
        restaurant.dishes.some(dish => dish.name.toLowerCase().includes(searchTerm))
    );
    
    AppState.recommendations = results;
    renderRecommendations();
}

// 切换页面
function switchPage(page) {
    console.log(`📄 切换到页面: ${page}`);
    
    // 更新导航状态
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    AppState.currentPage = page;
    
    // 根据页面加载相应内容
    switch (page) {
        case 'home':
            renderHomePage();
            break;
        case 'discover':
            renderDiscoverPage();
            break;
        case 'map':
            renderMapPage();
            break;
        case 'lists':
            renderListsPage();
            break;
        case 'profile':
            renderProfilePage();
            break;
    }
    
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 渲染首页
function renderHomePage() {
    document.querySelector('main').innerHTML = `
        <!-- Hero Section -->
        <section class="hero-section">
            <div class="hero-pattern"></div>
            <div class="floating-element" style="top: 20%; left: 10%;">
                <i class="fas fa-pepper-hot text-6xl text-white/20"></i>
            </div>
            <div class="floating-element" style="top: 60%; right: 15%; animation-delay: -2s;">
                <i class="fas fa-fish text-5xl text-white/15"></i>
            </div>
            <div class="floating-element" style="bottom: 20%; left: 20%; animation-delay: -4s;">
                <i class="fas fa-lemon text-4xl text-white/20"></i>
            </div>
            
            <div class="container mx-auto px-4 text-center text-white relative z-10">
                <h2 class="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                    发现地道美食
                    <br>
                    <span class="text-yellow-300">品味文化故事</span>
                </h2>
                <p class="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                    连接美食爱好者与地方饮食文化，通过本地"风味猎人"认证体系，发现真正地道、有文化价值的美食体验
                </p>
                
                <div class="search-container">
                    <i class="fas fa-search search-icon"></i>
                    <input type="text" id="mainSearch" placeholder="搜索餐厅、菜品、文化故事..." class="search-input">
                </div>
                
                <div class="flex flex-wrap justify-center gap-4 mt-8">
                    <button class="btn btn-outline btn-lg bg-white/20 border-white text-white hover:bg-white hover:text-orange-500">
                        <i class="fas fa-compass mr-2"></i>探索附近
                    </button>
                    <button id="hunterBtn" class="btn btn-outline btn-lg bg-white/20 border-white text-white hover:bg-white hover:text-orange-500">
                        <i class="fas fa-medal mr-2"></i>成为风味猎人
                    </button>
                </div>
            </div>
        </section>

        <!-- Featured Recommendations -->
        <section class="py-16 bg-white">
            <div class="container mx-auto px-4">
                <div class="text-center mb-12">
                    <h3 class="text-3xl font-bold text-gray-800 mb-4">🎯 今日推荐</h3>
                    <p class="text-gray-600 max-w-2xl mx-auto">
                        基于您的偏好和位置，为您精选最值得一试的地道美食
                    </p>
                </div>
                
                <div id="recommendations" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <!-- Recommendations will be loaded here -->
                </div>
                
                <div class="text-center mt-8">
                    <button id="loadMoreBtn" class="btn btn-primary">
                        <i class="fas fa-sync-alt mr-2"></i>加载更多推荐
                    </button>
                </div>
            </div>
        </section>

        <!-- Categories -->
        <section class="py-16 bg-gray-50">
            <div class="container mx-auto px-4">
                <div class="text-center mb-12">
                    <h3 class="text-3xl font-bold text-gray-800 mb-4">🍽️ 美食分类</h3>
                    <p class="text-gray-600">按菜系、场合、特色探索美食</p>
                </div>
                
                <div id="categories" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <!-- Categories will be loaded here -->
                </div>
            </div>
        </section>

        <!-- Top Hunters -->
        <section class="py-16 bg-white">
            <div class="container mx-auto px-4">
                <div class="text-center mb-12">
                    <h3 class="text-3xl font-bold text-gray-800 mb-4">🏆 明星风味猎人</h3>
                    <p class="text-gray-600">本地美食专家推荐</p>
                </div>
                
                <div id="topHunters" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <!-- Top hunters will be loaded here -->
                </div>
            </div>
        </section>
    `;
    
    // 重新渲染内容
    renderRecommendations();
    renderCategories();
    renderTopHunters();
    
    // 重新设置事件监听器
    setupEventListeners();
}

// 渲染推荐
function renderRecommendations() {
    const container = document.getElementById('recommendations');
    if (!container) return;
    
    if (AppState.recommendations.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
                <h4 class="text-xl font-semibold text-gray-600 mb-2">没有找到相关餐厅</h4>
                <p class="text-gray-500">试试搜索其他关键词或调整筛选条件</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = AppState.recommendations.map(restaurant => `
        <div class="recommendation-card fade-in" onclick="showRestaurantDetail(${restaurant.id})">
            <div class="relative overflow-hidden">
                <img src="${restaurant.image}" alt="${restaurant.name}" class="card-image">
                <div class="absolute top-4 left-4">
                    ${restaurant.isRecommended ? '<span class="badge badge-secondary"><i class="fas fa-star mr-1"></i>推荐</span>' : ''}
                    ${restaurant.certifiedBy.length > 0 ? '<span class="hunter-badge ml-2"><i class="fas fa-medal mr-1"></i>认证</span>' : ''}
                </div>
                <div class="absolute top-4 right-4">
                    <span class="rating-stars">
                        ${generateStarRating(restaurant.rating)}
                    </span>
                    <span class="text-white font-bold ml-1">${restaurant.rating}</span>
                </div>
            </div>
            
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <h4 class="text-xl font-bold text-gray-800">${restaurant.name}</h4>
                    <span class="cuisine-tag">${restaurant.cuisine}</span>
                </div>
                
                <p class="text-gray-600 mb-3 line-clamp-2">${restaurant.description}</p>
                
                <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center text-sm text-gray-500">
                        <i class="fas fa-map-marker-alt mr-1"></i>
                        <span>${restaurant.location}</span>
                    </div>
                    <div class="text-sm text-gray-500">
                        <i class="fas fa-comment mr-1"></i>
                        ${restaurant.reviewCount} 评价
                    </div>
                </div>
                
                <div class="flex items-center justify-between">
                    <div class="text-lg font-bold text-orange-600">
                        ${restaurant.priceRange}
                    </div>
                    <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); addToList(${restaurant.id})">
                        <i class="fas fa-plus mr-1"></i>收藏
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 渲染分类
function renderCategories() {
    const container = document.getElementById('categories');
    if (!container) return;
    
    container.innerHTML = AppState.categories.map(category => `
        <div class="food-card bg-white rounded-xl p-6 text-center cursor-pointer hover:shadow-lg transition-all duration-300" 
             onclick="filterByCategory('${category.name}')">
            <div class="text-4xl mb-3">${category.icon}</div>
            <h4 class="font-bold text-gray-800 mb-1">${category.name}</h4>
            <p class="text-sm text-gray-500">${category.count} 家餐厅</p>
        </div>
    `).join('');
}

// 渲染顶级猎人
function renderTopHunters() {
    const container = document.getElementById('topHunters');
    if (!container) return;
    
    const hunters = MockData.users.filter(user => user.isHunter).slice(0, 4);
    
    container.innerHTML = hunters.map(hunter => `
        <div class="bg-white rounded-xl p-6 text-center food-card">
            <img src="${hunter.avatar}" alt="${hunter.username}" class="w-20 h-20 rounded-full mx-auto mb-4">
            <div class="mb-2">
                <span class="hunter-badge">
                    <i class="fas fa-medal mr-1"></i>${hunter.hunterBadge}
                </span>
            </div>
            <h4 class="font-bold text-gray-800 mb-2">${hunter.username}</h4>
            <div class="flex justify-center space-x-4 text-sm text-gray-600 mb-4">
                <div>
                    <i class="fas fa-star text-yellow-500 mr-1"></i>
                    ${hunter.reviews} 评价
                </div>
                <div>
                    <i class="fas fa-users text-blue-500 mr-1"></i>
                    ${hunter.followers} 粉丝
                </div>
            </div>
            <button class="btn btn-sm btn-primary w-full" onclick="viewHunterProfile(${hunter.id})">
                查看主页
            </button>
        </div>
    `).join('');
}

// 生成星级评分
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

// 显示餐厅详情
function showRestaurantDetail(restaurantId) {
    const restaurant = AppState.restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;
    
    console.log(`🏪 显示餐厅详情: ${restaurant.name}`);
    
    // 创建餐厅详情模态框
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div class="relative">
                <img src="${restaurant.image}" alt="${restaurant.name}" class="w-full h-64 object-cover">
                <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="p-6">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h2 class="text-2xl font-bold text-gray-800 mb-2">${restaurant.name}</h2>
                        <p class="text-gray-600 mb-2">${restaurant.description}</p>
                        <div class="flex items-center space-x-4 text-sm text-gray-500">
                            <span><i class="fas fa-tag mr-1"></i>${restaurant.category}</span>
                            <span><i class="fas fa-map-marker-alt mr-1"></i>${restaurant.location}</span>
                            <span><i class="fas fa-clock mr-1"></i>${restaurant.hours || '营业时间：11:00-22:00'}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="flex items-center mb-2">
                            ${generateStarRating(restaurant.rating)}
                            <span class="ml-2 font-bold">${restaurant.rating}</span>
                        </div>
                        <p class="text-sm text-gray-500">${restaurant.reviewCount} 条评价</p>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-6">
                    <div class="text-lg font-bold text-orange-600">${restaurant.priceRange}</div>
                    <div class="flex space-x-2">
                        <button class="btn btn-primary" onclick="addToList(${restaurant.id}); this.closest('.fixed').remove();">
                            <i class="fas fa-heart mr-2"></i>收藏
                        </button>
                        <button class="btn btn-outline" onclick="showDirections(${restaurant.id}); this.closest('.fixed').remove();">
                            <i class="fas fa-directions mr-2"></i>导航
                        </button>
                    </div>
                </div>
                
                <div class="border-t pt-4">
                    <h3 class="font-bold mb-3">餐厅特色</h3>
                    <div class="flex flex-wrap gap-2 mb-4">
                        ${restaurant.specialties?.map(specialty => `
                            <span class="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">${specialty}</span>
                        `).join('') || '<span class="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">招牌菜品</span>'}
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <strong>电话：</strong> ${restaurant.phone || '暂无'}
                        </div>
                        <div>
                            <strong>地址：</strong> ${restaurant.address || restaurant.location}
                        </div>
                    </div>
                </div>
                
                <div class="mt-6 pt-4 border-t">
                    <button class="btn btn-block btn-outline" onclick="this.closest('.fixed').remove(); showReviewModal(${restaurant.id});">
                        <i class="fas fa-edit mr-2"></i>写评价
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // 添加动画效果
    setTimeout(() => {
        modal.querySelector('.bg-white').classList.add('scale-100');
    }, 10);
}

// 添加到清单
function addToList(restaurantId) {
    if (!AppState.currentUser) {
        showAuthModal('login');
        return;
    }
    
    console.log(`📋 添加餐厅到清单: ${restaurantId}`);
    // 这里会显示添加到清单的对话框，将在 lists.js 中实现
    
    // 显示成功提示
    showToast('已添加到收藏清单！', 'success');
}

// 按分类筛选
function filterByCategory(category) {
    console.log(`🏷️ 按分类筛选: ${category}`);
    
    const filtered = AppState.restaurants.filter(restaurant => 
        restaurant.cuisine === category
    );
    
    AppState.recommendations = filtered;
    renderRecommendations();
    
    // 更新搜索框
    const searchInput = document.getElementById('mainSearch');
    if (searchInput) {
        searchInput.value = category;
    }
}

// 查看猎人主页
function viewHunterProfile(hunterId) {
    console.log(`👤 查看风味猎人主页: ${hunterId}`);
    // 这里会显示猎人主页，将在 profile.js 中实现
}

// 加载更多推荐
function loadMoreRecommendations() {
    console.log('📈 加载更多推荐...');
    
    const currentCount = AppState.recommendations.length;
    const allRestaurants = AppState.restaurants;
    
    if (currentCount >= allRestaurants.length) {
        showToast('已经加载所有餐厅', 'info');
        return;
    }
    
    const moreRestaurants = allRestaurants.slice(currentCount, currentCount + 3);
    AppState.recommendations = [...AppState.recommendations, ...moreRestaurants];
    
    renderRecommendations();
    showToast('已加载更多推荐', 'success');
}

// 显示餐厅评价模态框
function showReviewModal(restaurantId) {
    const restaurant = AppState.restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-lg w-full">
            <div class="p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold">评价 ${restaurant.name}</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">评分</label>
                    <div class="flex space-x-2" id="rating-stars">
                        ${[1,2,3,4,5].map(i => `
                            <i class="fas fa-star text-2xl cursor-pointer text-gray-300 hover:text-yellow-400" 
                               data-rating="${i}" onclick="setRating(${i})"></i>
                        `).join('')}
                    </div>
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">评价内容</label>
                    <textarea id="review-content" class="w-full p-3 border rounded-lg" 
                              rows="4" placeholder="分享您的用餐体验..."></textarea>
                </div>
                
                <div class="flex space-x-3">
                    <button class="btn btn-outline flex-1" onclick="this.closest('.fixed').remove()">
                        取消
                    </button>
                    <button class="btn btn-primary flex-1" onclick="submitReview(${restaurant.id})">
                        提交评价
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 设置评分
function setRating(rating) {
    const stars = document.querySelectorAll('#rating-stars .fa-star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('text-gray-300');
            star.classList.add('text-yellow-400');
        } else {
            star.classList.add('text-gray-300');
            star.classList.remove('text-yellow-400');
        }
    });
    document.getElementById('rating-stars').dataset.currentRating = rating;
}

// 提交评价
function submitReview(restaurantId) {
    const rating = parseInt(document.getElementById('rating-stars').dataset.currentRating || 0);
    const content = document.getElementById('review-content').value.trim();
    
    if (!rating || !content) {
        alert('请填写评分和评价内容');
        return;
    }
    
    const review = {
        id: Date.now(),
        restaurantId,
        rating,
        content,
        userName: '用户' + Math.floor(Math.random() * 1000),
        date: new Date().toLocaleDateString('zh-CN'),
        helpful: 0
    };
    
    // 添加到评价列表
    if (!AppState.restaurantReviews) {
        AppState.restaurantReviews = {};
    }
    if (!AppState.restaurantReviews[restaurantId]) {
        AppState.restaurantReviews[restaurantId] = [];
    }
    AppState.restaurantReviews[restaurantId].unshift(review);
    
    // 更新餐厅评分
    const restaurant = AppState.restaurants.find(r => r.id === restaurantId);
    if (restaurant) {
        const reviews = AppState.restaurantReviews[restaurantId];
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        restaurant.rating = Math.round(avgRating * 10) / 10;
        restaurant.reviewCount = reviews.length;
    }
    
    // 关闭模态框
    document.querySelector('.fixed').remove();
    
    // 显示成功消息
    showNotification('评价提交成功！', 'success');
    
    // 重新渲染当前页面
    switchPage(AppState.currentPage);
}

// 显示导航
function showDirections(restaurantId) {
    const restaurant = AppState.restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return;
    
    // 切换到地图页面并显示路线
    switchPage('map');
    setTimeout(() => {
        if (typeof MapManager !== 'undefined' && MapManager.showRoute) {
            MapManager.showRoute(restaurant.lat, restaurant.lng);
        } else {
            showNotification(`导航到 ${restaurant.name} (${restaurant.location})`, 'info');
        }
    }, 500);
}

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
    
    notification.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}-circle mr-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 探索附近功能
function exploreNearby() {
    if (!AppState.userLocation) {
        showNotification('请先获取您的位置信息', 'error');
        getCurrentLocation();
        return;
    }
    
    showNotification('正在探索附近的餐厅...', 'info');
    
    // 切换到发现页面
    switchPage('discover');
    
    // 设置位置过滤器
    setTimeout(() => {
        const locationFilter = document.getElementById('location-filter');
        if (locationFilter) {
            locationFilter.value = 'nearby';
            filterDiscoverResults();
        } else {
            // 如果过滤器不存在，直接显示附近的餐厅
            const resultsContainer = document.getElementById('discoverResults');
            if (resultsContainer) {
                const nearbyRestaurants = AppState.restaurants.filter(restaurant => {
                    if (!restaurant.lat || !restaurant.lng) return false;
                    const distance = calculateDistance(
                        AppState.userLocation.lat,
                        AppState.userLocation.lng,
                        restaurant.lat,
                        restaurant.lng
                    );
                    return distance <= 5; // 5公里范围内
                });
                
                resultsContainer.innerHTML = nearbyRestaurants.map(restaurant => `
                    <div class="restaurant-card bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105" onclick="showRestaurantDetail(${restaurant.id})">
                        <img src="${restaurant.image}" alt="${restaurant.name}" class="w-full h-48 object-cover">
                        <div class="p-4">
                            <h4 class="font-bold text-lg mb-2">${restaurant.name}</h4>
                            <p class="text-gray-600 text-sm mb-2">${restaurant.description}</p>
                            <div class="flex items-center justify-between">
                                <div class="flex items-center">
                                    <div class="rating-stars mr-2">
                                        ${generateStars(restaurant.rating)}
                                    </div>
                                    <span class="text-sm font-medium">${restaurant.rating}</span>
                                </div>
                                <span class="text-sm text-gray-500">
                                    <i class="fas fa-location-dot mr-1"></i>${formatDistance(calculateDistance(
                                        AppState.userLocation.lat,
                                        AppState.userLocation.lng,
                                        restaurant.lat,
                                        restaurant.lng
                                    ))}
                                </span>
                            </div>
                        </div>
                    </div>
                `).join('') || '<p class="text-gray-500 text-center">附近没有找到餐厅</p>';
            }
        }
    }, 500);
}

// 获取当前位置
function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                AppState.userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                showNotification('位置获取成功！', 'success');
                
                // 更新位置显示
                updateLocationDisplay();
                
                // 保存到本地存储
                localStorage.setItem('userLocation', JSON.stringify(AppState.userLocation));
            },
            error => {
                console.error('获取位置失败:', error);
                showNotification('获取位置失败，请检查权限设置', 'error');
                
                // 尝试从本地存储获取上次的位置
                const savedLocation = localStorage.getItem('userLocation');
                if (savedLocation) {
                    AppState.userLocation = JSON.parse(savedLocation);
                    showNotification('使用上次的位置信息', 'info');
                    updateLocationDisplay();
                }
            }
        );
    } else {
        showNotification('您的浏览器不支持定位功能', 'error');
        
        // 尝试从本地存储获取位置
        const savedLocation = localStorage.getItem('userLocation');
        if (savedLocation) {
            AppState.userLocation = JSON.parse(savedLocation);
            updateLocationDisplay();
        }
    }
}

// 更新位置显示
function updateLocationDisplay() {
    if (!AppState.userLocation) return;
    
    const locationElement = document.querySelector('.location-display');
    if (locationElement) {
        // 保存现有的点击事件处理器
        const existingOnclick = locationElement.onclick;
        
        locationElement.innerHTML = `
            <i class="fas fa-location-dot text-green-500 mr-2"></i>
            <span>当前位置已定位</span>
        `;
        locationElement.classList.add('cursor-pointer');
        
        // 恢复点击事件处理器（如果已存在）
        if (existingOnclick) {
            locationElement.onclick = existingOnclick;
        } else {
            locationElement.onclick = () => showLocationInfo();
        }
    }
    
    // 更新底部导航的位置状态
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        if (item.dataset.page === 'discover') {
            item.innerHTML = `
                <i class="fas fa-compass text-xl mb-1"></i>
                <div class="text-xs">发现</div>
                <div class="w-2 h-2 bg-green-500 rounded-full mx-auto mt-1"></div>
            `;
        }
    });
}

// 显示位置信息
function showLocationInfo() {
    console.log('📍 显示位置信息，当前位置状态:', AppState.userLocation);
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    
    let locationInfoHtml = '';
    if (AppState.userLocation) {
        locationInfoHtml = `
            <div class="flex items-center mb-4">
                <i class="fas fa-map-marker-alt text-orange-500 mr-3"></i>
                <div>
                    <p class="font-medium">纬度: ${AppState.userLocation.lat.toFixed(6)}</p>
                    <p class="font-medium">经度: ${AppState.userLocation.lng.toFixed(6)}</p>
                </div>
            </div>
        `;
    } else {
        locationInfoHtml = `
            <div class="flex items-center mb-4">
                <i class="fas fa-location-dot text-gray-400 mr-3"></i>
                <div>
                    <p class="text-gray-600">位置信息未获取</p>
                    <p class="text-sm text-gray-500">点击下方按钮获取位置</p>
                </div>
            </div>
        `;
    }
    
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-md w-full">
            <div class="p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold">位置信息</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="space-y-3">
                    ${locationInfoHtml}
                    
                    <div class="border-t pt-3 space-y-2">
                        ${AppState.userLocation ? `
                            <button class="btn btn-primary w-full" onclick="this.closest('.fixed').remove(); exploreNearby();">
                                <i class="fas fa-compass mr-2"></i>探索附近餐厅
                            </button>
                        ` : ''}
                        <button class="btn btn-outline w-full" onclick="getCurrentLocation(); this.closest('.fixed').remove();">
                            <i class="fas fa-location-arrow mr-2"></i>获取当前位置
                        </button>
                        <button class="btn btn-outline w-full" onclick="showLocationSelector(); this.closest('.fixed').remove();">
                            <i class="fas fa-map-pin mr-2"></i>选择其他位置
                        </button>
                        <button class="btn btn-outline w-full" onclick="showPopularLocations(); this.closest('.fixed').remove();">
                            <i class="fas fa-city mr-2"></i>热门地点
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 显示位置选择器
function showLocationSelector() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-lg w-full">
            <div class="p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold">选择位置</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium mb-2">地址搜索</label>
                        <input type="text" id="locationSearchInput" placeholder="输入地址或地点名称..." 
                               class="input input-bordered w-full" onkeypress="if(event.key==='Enter') searchLocation()">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium mb-2">或手动输入坐标</label>
                        <div class="grid grid-cols-2 gap-2">
                            <input type="number" id="manualLat" placeholder="纬度" class="input input-bordered" 
                                   value="${AppState.userLocation?.lat || ''}">
                            <input type="number" id="manualLng" placeholder="经度" class="input input-bordered" 
                                   value="${AppState.userLocation?.lng || ''}">
                        </div>
                    </div>
                    
                    <div class="flex space-x-2">
                        <button class="btn btn-primary flex-1" onclick="confirmManualLocation()">
                            <i class="fas fa-check mr-2"></i>确认位置
                        </button>
                        <button class="btn btn-outline flex-1" onclick="getCurrentLocation()">
                            <i class="fas fa-location-arrow mr-2"></i>使用当前位置
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 显示热门地点
function showPopularLocations() {
    const popularLocations = [
        { name: '北京·王府井', lat: 39.9097, lng: 116.4134 },
        { name: '上海·外滩', lat: 31.2397, lng: 121.4994 },
        { name: '广州·天河', lat: 23.1342, lng: 113.3360 },
        { name: '深圳·南山', lat: 22.5431, lng: 114.0579 },
        { name: '成都·春熙路', lat: 30.6570, lng: 104.0657 },
        { name: '杭州·西湖', lat: 30.2741, lng: 120.1551 },
        { name: '西安·钟楼', lat: 34.3416, lng: 108.9398 },
        { name: '重庆·解放碑', lat: 29.5630, lng: 106.5800 }
    ];
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-lg w-full">
            <div class="p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold">热门地点</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="grid grid-cols-2 gap-2">
                    ${popularLocations.map(location => `
                        <button class="btn btn-outline btn-sm" onclick="selectPopularLocation(${location.lat}, ${location.lng}, '${location.name}')">
                            <i class="fas fa-map-marker-alt mr-1"></i>${location.name}
                        </button>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 搜索位置
function searchLocation() {
    const searchInput = document.getElementById('locationSearchInput');
    const query = searchInput.value.trim();
    
    if (!query) {
        showToast('请输入搜索关键词', 'warning');
        return;
    }
    
    // 模拟位置搜索（实际应用中需要调用地理编码API）
    showToast(`搜索 "${query}" 中...`, 'info');
    
    // 模拟搜索结果
    setTimeout(() => {
        const mockResults = [
            { name: query + ' (模拟结果)', lat: 39.9042 + (Math.random() - 0.5) * 0.1, lng: 116.4074 + (Math.random() - 0.5) * 0.1 }
        ];
        
        showSearchResults(mockResults);
    }, 1000);
}

// 显示搜索结果
function showSearchResults(results) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-lg w-full">
            <div class="p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold">搜索结果</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="space-y-2">
                    ${results.map(result => `
                        <button class="btn btn-outline w-full text-left" onclick="selectSearchLocation(${result.lat}, ${result.lng}, '${result.name}')">
                            <i class="fas fa-map-marker-alt mr-2"></i>${result.name}
                            <br><small class="text-gray-500">坐标: ${result.lat.toFixed(4)}, ${result.lng.toFixed(4)}</small>
                        </button>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 选择搜索位置
function selectSearchLocation(lat, lng, name) {
    AppState.userLocation = { lat, lng };
    localStorage.setItem('userLocation', JSON.stringify(AppState.userLocation));
    
    updateLocationDisplay();
    showToast(`已切换到: ${name}`, 'success');
    
    // 关闭所有模态框
    document.querySelectorAll('.fixed').forEach(modal => modal.remove());
}

// 选择热门位置
function selectPopularLocation(lat, lng, name) {
    AppState.userLocation = { lat, lng };
    localStorage.setItem('userLocation', JSON.stringify(AppState.userLocation));
    
    updateLocationDisplay();
    showToast(`已切换到: ${name}`, 'success');
    
    // 关闭所有模态框
    document.querySelectorAll('.fixed').forEach(modal => modal.remove());
}

// 确认手动输入的位置
function confirmManualLocation() {
    const lat = parseFloat(document.getElementById('manualLat').value);
    const lng = parseFloat(document.getElementById('manualLng').value);
    
    if (isNaN(lat) || isNaN(lng)) {
        showToast('请输入有效的坐标', 'error');
        return;
    }
    
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        showToast('坐标范围无效', 'error');
        return;
    }
    
    AppState.userLocation = { lat, lng };
    localStorage.setItem('userLocation', JSON.stringify(AppState.userLocation));
    
    updateLocationDisplay();
    showToast('位置已更新', 'success');
    
    // 关闭模态框
    document.querySelectorAll('.fixed').forEach(modal => modal.remove());
}

// 餐厅卡片点击效果
function addCardClickEffects() {
    document.addEventListener('click', function(e) {
        const card = e.target.closest('.restaurant-card');
        if (card) {
            // 添加点击波纹效果
            const ripple = document.createElement('div');
            ripple.className = 'absolute bg-black bg-opacity-10 rounded-full animate-ping';
            ripple.style.width = '20px';
            ripple.style.height = '20px';
            ripple.style.left = (e.clientX - card.getBoundingClientRect().left - 10) + 'px';
            ripple.style.top = (e.clientY - card.getBoundingClientRect().top - 10) + 'px';
            
            card.style.position = 'relative';
            card.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
            
            // 添加点击缩放效果
            card.classList.add('scale-95');
            setTimeout(() => card.classList.remove('scale-95'), 150);
        }
    });
}

// 渲染发现页面
function renderDiscoverPage() {
    document.querySelector('main').innerHTML = `
        <div class="container mx-auto px-4 py-8">
            <div class="text-center mb-8">
                <h1 class="text-4xl font-bold text-gray-800 mb-4">🔍 发现美食</h1>
                <p class="text-gray-600">探索您附近的地道美食和隐藏餐厅</p>
            </div>
            
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- 搜索和筛选 -->
                <div class="lg:col-span-1">
                    <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
                        <h3 class="text-lg font-bold mb-4">搜索餐厅</h3>
                        <div class="relative mb-4">
                            <input type="text" id="discoverSearch" placeholder="搜索餐厅、菜品..." class="input input-bordered w-full">
                            <i class="fas fa-search absolute right-3 top-3 text-gray-400"></i>
                        </div>
                        
                        <h4 class="font-semibold mb-2">菜系分类</h4>
                        <div id="discoverCategories" class="space-y-2">
                            ${AppState.categories.map(cat => `
                                <label class="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" class="checkbox checkbox-sm" value="${cat.name}" onchange="filterDiscoverResults()">
                                    <span>${cat.icon} ${cat.name}</span>
                                </label>
                            `).join('')}
                        </div>
                        
                        <h4 class="font-semibold mb-2 mt-4">价格范围</h4>
                        <div class="space-y-2">
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="priceRange" value="all" class="radio radio-sm" checked onchange="filterDiscoverResults()">
                                <span>全部</span>
                            </label>
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="priceRange" value="budget" class="radio radio-sm" onchange="filterDiscoverResults()">
                                <span>经济实惠</span>
                            </label>
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="priceRange" value="mid" class="radio radio-sm" onchange="filterDiscoverResults()">
                                <span>中等消费</span>
                            </label>
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="priceRange" value="premium" class="radio radio-sm" onchange="filterDiscoverResults()">
                                <span>高端餐厅</span>
                            </label>
                        </div>
                    </div>
                </div>
                
                <!-- 搜索结果 -->
                <div class="lg:col-span-2">
                    <div id="discoverResults" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Results will be loaded here -->
                    </div>
                    <div class="text-center mt-8">
                        <button id="loadMoreDiscoverBtn" class="btn btn-primary" onclick="loadMoreDiscoverResults()">
                            <i class="fas fa-sync-alt mr-2"></i>加载更多
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 初始化发现页面数据
    filterDiscoverResults();
    
    // 设置搜索事件监听
    const searchInput = document.getElementById('discoverSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterDiscoverResults, 300));
    }
}

// 渲染地图页面
function renderMapPage() {
    document.querySelector('main').innerHTML = `
        <div class="relative h-screen">
            <div id="mapContainer" class="w-full h-full">
                <!-- Map will be initialized here -->
            </div>
            
            <div class="absolute top-4 left-4 right-4 z-10">
                <div class="bg-white rounded-lg shadow-lg p-4">
                    <div class="flex items-center space-x-2 mb-2">
                        <i class="fas fa-search text-gray-400"></i>
                        <input type="text" id="mapSearch" placeholder="在地图上搜索餐厅..." class="input input-bordered flex-1">
                    </div>
                    <div class="flex space-x-2">
                        <button class="btn btn-sm btn-primary" onclick="MapManager.locateUser()">
                            <i class="fas fa-location-arrow mr-1"></i>定位
                        </button>
                        <button class="btn btn-sm btn-outline" onclick="MapManager.toggleARNavigation()">
                            <i class="fas fa-camera mr-1"></i>AR导航
                        </button>
                        <button class="btn btn-sm btn-outline" onclick="toggleMapFilters()">
                            <i class="fas fa-filter mr-1"></i>筛选
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="mapFilters" class="absolute top-20 left-4 z-10 bg-white rounded-lg shadow-lg p-4 hidden">
                <h4 class="font-semibold mb-2">显示选项</h4>
                <div class="space-y-2">
                    <label class="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" class="checkbox checkbox-sm" checked>
                        <span>餐厅</span>
                    </label>
                    <label class="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" class="checkbox checkbox-sm" checked>
                        <span>风味猎人</span>
                    </label>
                    <label class="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" class="checkbox checkbox-sm">
                        <span>推荐路线</span>
                    </label>
                </div>
            </div>
        </div>
    `;
    
    // 初始化地图
    setTimeout(() => {
        if (typeof MapManager !== 'undefined') {
            MapManager.init();
        } else {
            console.error('地图管理器未加载');
            showToast('地图功能加载失败', 'error');
        }
    }, 100);
}

// 渲染清单页面
function renderListsPage() {
    document.querySelector('main').innerHTML = `
        <div class="container mx-auto px-4 py-8">
            <div class="flex justify-between items-center mb-8">
                <h1 class="text-3xl font-bold text-gray-800">📋 我的清单</h1>
                <button class="btn btn-primary" onclick="showCreateListModal()">
                    <i class="fas fa-plus mr-2"></i>创建清单
                </button>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <!-- Default wishlist -->
                <div class="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow" onclick="showListDetail('wishlist')">
                    <div class="flex items-center mb-4">
                        <div class="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mr-4">
                            <i class="fas fa-heart text-pink-500 text-xl"></i>
                        </div>
                        <div>
                            <h3 class="text-lg font-bold">想去的餐厅</h3>
                            <p class="text-gray-600 text-sm">${AppState.currentUser?.wishlist?.length || 0} 家餐厅</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); viewList('wishlist')">
                            查看 <i class="fas fa-arrow-right ml-1"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Default visited -->
                <div class="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow" onclick="showListDetail('visited')">
                    <div class="flex items-center mb-4">
                        <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                            <i class="fas fa-check-circle text-green-500 text-xl"></i>
                        </div>
                        <div>
                            <h3 class="text-lg font-bold">已去过的餐厅</h3>
                            <p class="text-gray-600 text-sm">${AppState.currentUser?.visited?.length || 0} 家餐厅</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); viewList('visited')">
                            查看 <i class="fas fa-arrow-right ml-1"></i>
                        </button>
                    </div>
                </div>
                
                <!-- User created lists -->
                <div id="userLists">
                    <!-- User created lists will be loaded here -->
                </div>
            </div>
            
            <!-- Recent activity -->
            <div class="mt-12">
                <h2 class="text-2xl font-bold text-gray-800 mb-6">最近活动</h2>
                <div class="bg-white rounded-xl shadow-lg p-6">
                    <div id="recentActivity">
                        <!-- Recent activity will be loaded here -->
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 加载用户清单
    loadUserLists();
    loadRecentActivity();
}

// 渲染个人资料页面
function renderProfilePage() {
    const user = AppState.currentUser;
    
    if (!user) {
        document.querySelector('main').innerHTML = `
            <div class="container mx-auto px-4 py-16 text-center">
                <i class="fas fa-user-circle text-6xl text-gray-300 mb-4"></i>
                <h2 class="text-2xl font-bold text-gray-800 mb-4">请先登录</h2>
                <p class="text-gray-600 mb-8">登录后可以查看个人资料和更多功能</p>
                <button class="btn btn-primary" onclick="showAuthModal('login')">
                    <i class="fas fa-sign-in-alt mr-2"></i>立即登录
                </button>
            </div>
        `;
        return;
    }
    
    document.querySelector('main').innerHTML = `
        <div class="container mx-auto px-4 py-8">
            <!-- Profile Header -->
            <div class="bg-white rounded-xl shadow-lg p-8 mb-8">
                <div class="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                    <img src="${user.avatar}" alt="${user.username}" class="w-24 h-24 rounded-full">
                    <div class="flex-1 text-center md:text-left">
                        <h1 class="text-3xl font-bold text-gray-800 mb-2">${user.username}</h1>
                        <p class="text-gray-600 mb-4">${user.bio || '暂无个人简介'}</p>
                        <div class="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
                            <div class="text-center">
                                <div class="text-2xl font-bold text-orange-600">${user.reviews || 0}</div>
                                <div class="text-sm text-gray-600">评价</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-blue-600">${user.followers || 0}</div>
                                <div class="text-sm text-gray-600">粉丝</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-green-600">${user.following || 0}</div>
                                <div class="text-sm text-gray-600">关注</div>
                            </div>
                        </div>
                        <div class="flex flex-wrap justify-center md:justify-start gap-2">
                            <button class="btn btn-primary" onclick="editProfile()">
                                <i class="fas fa-edit mr-2"></i>编辑资料
                            </button>
                            <button class="btn btn-outline" onclick="viewHunterProfile(${user.id})">
                                <i class="fas fa-medal mr-2"></i>风味猎人
                            </button>
                            <button class="btn btn-outline" onclick="showSettings()">
                                <i class="fas fa-cog mr-2"></i>设置
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Hunter Status -->
            ${user.isHunter ? `
                <div class="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-6 mb-8 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="text-xl font-bold mb-2">🏆 认证风味猎人</h3>
                            <p class="opacity-90">${user.hunterBadge} • ${user.certifiedRestaurants || 0} 家认证餐厅</p>
                        </div>
                        <div class="text-right">
                            <div class="text-2xl font-bold">${user.hunterLevel || 1}级</div>
                            <div class="text-sm opacity-90">${user.hunterPoints || 0} 积分</div>
                        </div>
                    </div>
                </div>
            ` : ''}
            
            <!-- Recent Reviews -->
            <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-2xl font-bold text-gray-800">最近评价</h2>
                    <button class="btn btn-sm btn-outline" onclick="viewAllReviews()">查看全部</button>
                </div>
                <div id="recentReviews">
                    <!-- Recent reviews will be loaded here -->
                </div>
            </div>
            
            <!-- Favorite Categories -->
            <div class="bg-white rounded-xl shadow-lg p-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-6">偏好菜系</h2>
                <div id="favoriteCategories" class="flex flex-wrap gap-2">
                    <!-- Favorite categories will be loaded here -->
                </div>
            </div>
        </div>
    `;
    
    // 加载用户数据
    loadUserRecentReviews();
    loadUserFavoriteCategories();
}

// 显示认证模态框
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

// 发现页面相关函数
function filterDiscoverResults() {
    const searchTerm = document.getElementById('discoverSearch')?.value.toLowerCase() || '';
    const selectedCategories = Array.from(document.querySelectorAll('#discoverCategories input:checked')).map(cb => cb.value);
    const priceRange = document.querySelector('input[name="priceRange"]:checked')?.value || 'all';
    
    let filteredRestaurants = AppState.restaurants.filter(restaurant => {
        // 搜索过滤
        const matchesSearch = !searchTerm || 
            restaurant.name.toLowerCase().includes(searchTerm) ||
            restaurant.description.toLowerCase().includes(searchTerm) ||
            restaurant.category.toLowerCase().includes(searchTerm);
        
        // 分类过滤
        const matchesCategory = selectedCategories.length === 0 || 
            selectedCategories.includes(restaurant.category);
        
        // 价格过滤
        let matchesPrice = true;
        if (priceRange !== 'all') {
            const priceLevel = restaurant.priceLevel || 2;
            switch (priceRange) {
                case 'budget':
                    matchesPrice = priceLevel <= 2;
                    break;
                case 'mid':
                    matchesPrice = priceLevel >= 2 && priceLevel <= 3;
                    break;
                case 'premium':
                    matchesPrice = priceLevel >= 3;
                    break;
            }
        }
        
        return matchesSearch && matchesCategory && matchesPrice;
    });
    
    renderDiscoverResults(filteredRestaurants);
}

function renderDiscoverResults(restaurants) {
    const resultsContainer = document.getElementById('discoverResults');
    if (!resultsContainer) return;
    
    if (restaurants.length === 0) {
        resultsContainer.innerHTML = `
            <div class="col-span-2 text-center py-12">
                <i class="fas fa-search text-4xl text-gray-300 mb-4"></i>
                <p class="text-gray-600">没有找到符合条件的餐厅</p>
                <p class="text-sm text-gray-500 mt-2">试试调整搜索条件或分类筛选</p>
            </div>
        `;
        return;
    }
    
    resultsContainer.innerHTML = restaurants.map(restaurant => `
        <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer" onclick="showRestaurantDetail(${restaurant.id})">
            <img src="${restaurant.image}" alt="${restaurant.name}" class="w-full h-48 object-cover">
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-lg font-bold text-gray-800">${restaurant.name}</h3>
                    <div class="flex items-center space-x-1">
                        <i class="fas fa-star text-yellow-400"></i>
                        <span class="text-sm font-semibold">${restaurant.rating}</span>
                    </div>
                </div>
                <p class="text-gray-600 text-sm mb-3">${restaurant.description}</p>
                <div class="flex items-center justify-between text-sm text-gray-500">
                     <span><i class="fas fa-tag mr-1"></i>${restaurant.category}</span>
                     <span><i class="fas fa-map-marker-alt mr-1"></i>${formatDistance(restaurant.distance)}</span>
                 </div>
                <div class="flex items-center justify-between mt-3">
                    <span class="text-orange-600 font-semibold">${restaurant.priceRange}</span>
                    <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); addToList(${restaurant.id}, 'wishlist')">
                        <i class="fas fa-heart mr-1"></i>收藏
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function loadMoreDiscoverResults() {
    // 模拟加载更多结果
    showToast('已加载更多餐厅', 'success');
}

// 地图页面相关函数
function toggleMapFilters() {
    const filters = document.getElementById('mapFilters');
    if (filters) {
        filters.classList.toggle('hidden');
    }
}

// 清单页面相关函数
function loadUserLists() {
    const userListsContainer = document.getElementById('userLists');
    if (!userListsContainer || !AppState.currentUser) return;
    
    // 模拟用户创建的清单
    const userLists = [
        { id: 1, name: '约会餐厅', icon: 'fa-heart', color: 'pink', count: 8 },
        { id: 2, name: '商务聚餐', icon: 'fa-briefcase', color: 'blue', count: 12 },
        { id: 3, name: '家庭聚餐', icon: 'fa-home', color: 'green', count: 15 }
    ];
    
    userListsContainer.innerHTML = userLists.map(list => `
        <div class="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow" onclick="showListDetail(${list.id})">
            <div class="flex items-center mb-4">
                <div class="w-12 h-12 bg-${list.color}-100 rounded-lg flex items-center justify-center mr-4">
                    <i class="fas ${list.icon} text-${list.color}-500 text-xl"></i>
                </div>
                <div>
                    <h3 class="text-lg font-bold">${list.name}</h3>
                    <p class="text-gray-600 text-sm">${list.count} 家餐厅</p>
                </div>
            </div>
            <div class="text-right">
                <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); viewList(${list.id})">
                    查看 <i class="fas fa-arrow-right ml-1"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function loadRecentActivity() {
    const activityContainer = document.getElementById('recentActivity');
    if (!activityContainer) return;
    
    // 模拟最近活动数据
    const activities = [
        { type: 'review', restaurant: '老北京炸酱面', time: '2小时前', icon: 'fa-star', color: 'yellow' },
        { type: 'add_to_list', restaurant: '川味小厨', list: '想去的餐厅', time: '1天前', icon: 'fa-plus', color: 'green' },
        { type: 'visit', restaurant: '粤式茶餐厅', time: '3天前', icon: 'fa-check', color: 'blue' }
    ];
    
    activityContainer.innerHTML = activities.map(activity => `
        <div class="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg">
            <div class="w-10 h-10 bg-${activity.color}-100 rounded-full flex items-center justify-center">
                <i class="fas ${activity.icon} text-${activity.color}-600"></i>
            </div>
            <div class="flex-1">
                <p class="text-gray-800">
                    ${activity.type === 'review' ? '评价了' : 
                      activity.type === 'add_to_list' ? '添加到清单' :
                      activity.type === 'visit' ? '访问了' : ''}
                    <span class="font-semibold">${activity.restaurant}</span>
                </p>
                <p class="text-sm text-gray-500">${activity.time}</p>
            </div>
        </div>
    `).join('');
}

function showCreateListModal() {
    showToast('创建清单功能开发中...', 'info');
}

function showListDetail(listId) {
    showToast('清单详情功能开发中...', 'info');
}

function viewList(listId) {
    showToast('查看清单功能开发中...', 'info');
}

// 个人资料页面相关函数
function loadUserRecentReviews() {
    const reviewsContainer = document.getElementById('recentReviews');
    if (!reviewsContainer || !AppState.currentUser) return;
    
    // 模拟用户最近的评价
    const recentReviews = [
        { restaurant: '老北京炸酱面', rating: 5, comment: '味道很正宗，服务也很好', date: '2024-01-15' },
        { restaurant: '川味小厨', rating: 4, comment: '麻辣味很正，就是有点咸', date: '2024-01-12' },
        { restaurant: '粤式茶餐厅', rating: 5, comment: '环境不错，点心很精致', date: '2024-01-10' }
    ];
    
    reviewsContainer.innerHTML = recentReviews.map(review => `
        <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0 last:mb-0">
            <div class="flex justify-between items-start mb-2">
                <h4 class="font-semibold text-gray-800">${review.restaurant}</h4>
                <div class="flex items-center">
                    ${Array(review.rating).fill('').map(() => '<i class="fas fa-star text-yellow-400 text-sm"></i>').join('')}
                </div>
            </div>
            <p class="text-gray-600 text-sm mb-2">${review.comment}</p>
            <p class="text-gray-500 text-xs">${review.date}</p>
        </div>
    `).join('');
}

function loadUserFavoriteCategories() {
    const categoriesContainer = document.getElementById('favoriteCategories');
    if (!categoriesContainer || !AppState.currentUser) return;
    
    // 模拟用户偏好的菜系
    const favoriteCategories = [
        { name: '川菜', count: 15 },
        { name: '粤菜', count: 12 },
        { name: '湘菜', count: 8 },
        { name: '鲁菜', count: 6 }
    ];
    
    categoriesContainer.innerHTML = favoriteCategories.map(cat => `
        <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
            ${cat.name} (${cat.count})
        </span>
    `).join('');
}

function editProfile() {
    showToast('编辑资料功能开发中...', 'info');
}

function viewHunterProfile(userId) {
    if (typeof FlavorHunterManager !== 'undefined') {
        FlavorHunterManager.showProfile();
    } else {
        showToast('风味猎人功能加载中...', 'info');
    }
}

function showSettings() {
    showToast('设置功能开发中...', 'info');
}

function viewAllReviews() {
    showToast('查看全部评价功能开发中...', 'info');
}

// 关闭认证模态框
function closeAuthModal() {
    const modal = document.getElementById('authModal');
    modal.classList.remove('modal-open');
    document.getElementById('authForm').reset();
}

// 切换认证模式
function switchAuthMode() {
    const title = document.getElementById('authTitle');
    const isLogin = title.textContent === '登录';
    showAuthModal(isLogin ? 'register' : 'login');
}

// 显示猎人申请
function showHunterApplication() {
    console.log('🏆 显示风味猎人申请');
    // 这里会显示猎人申请页面，将在 hunter.js 中实现
    showToast('风味猎人功能开发中...', 'info');
}

// 更新UI为登录用户
function updateUIForLoggedInUser() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const userProfile = document.getElementById('userProfile');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    
    if (loginBtn) loginBtn.classList.add('hidden');
    if (registerBtn) registerBtn.classList.add('hidden');
    if (userProfile) userProfile.classList.remove('hidden');
    if (userAvatar) userAvatar.src = AppState.currentUser.avatar;
    if (userName) userName.textContent = AppState.currentUser.username;
}

// 显示提示消息
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} fixed top-4 right-4 z-50 slide-up`;
    toast.innerHTML = `
        <div>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 初始化页面
function initializePage() {
    console.log('📄 初始化页面');
    renderHomePage();
}

// 工具函数
function formatDistance(distance) {
    if (distance < 1) {
        return Math.round(distance * 1000) + 'm';
    }
    return distance.toFixed(1) + 'km';
}

function formatPrice(price) {
    return '¥' + price;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
}

// 初始化地图模块
function initMaps() {
    console.log('🗺️ 初始化地图模块...');
    // 地图初始化逻辑将在后续步骤中实现
}

// 导出函数供其他模块使用
window.AppState = AppState;
window.MockData = MockData;
window.showToast = showToast;
window.showAuthModal = showAuthModal;
window.closeAuthModal = closeAuthModal;
window.switchAuthMode = switchAuthMode;
window.showRestaurantDetail = showRestaurantDetail;
window.addToList = addToList;
window.filterByCategory = filterByCategory;
window.viewHunterProfile = viewHunterProfile;
window.loadMoreRecommendations = loadMoreRecommendations;
window.initMaps = initMaps;