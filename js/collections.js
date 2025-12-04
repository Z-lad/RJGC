// 风味寻踪 - 清单和收藏系统
// Taste Trekker - Lists and Favorites System

// 收藏系统配置
const CollectionConfig = {
    // 默认收藏夹
    defaultLists: [
        {
            id: 'favorites',
            name: '我的最爱',
            icon: 'fa-heart',
            color: 'text-red-500',
            description: '收藏最喜欢的餐厅',
            isDefault: true
        },
        {
            id: 'want-to-try',
            name: '想要尝试',
            icon: 'fa-bookmark',
            color: 'text-blue-500',
            description: '标记想要尝试的餐厅',
            isDefault: true
        },
        {
            id: 'been-there',
            name: '已经去过',
            icon: 'fa-check-circle',
            color: 'text-green-500',
            description: '记录已经去过的餐厅',
            isDefault: true
        }
    ],
    
    // 用户可创建的收藏夹类型
    listTypes: [
        { key: 'restaurant', name: '餐厅', icon: 'fa-utensils' },
        { key: 'dish', name: '菜品', icon: 'fa-pizza-slice' },
        { key: 'cuisine', name: '菜系', icon: 'fa-globe-asia' },
        { key: 'location', name: '地点', icon: 'fa-map-marker-alt' },
        { key: 'price', name: '价格', icon: 'fa-coins' },
        { key: 'custom', name: '自定义', icon: 'fa-plus' }
    ],
    
    // 收藏夹限制
    maxUserLists: 20,
    maxItemsPerList: 100,
    maxListNameLength: 50,
    maxListDescriptionLength: 200,
    
    // 奖励积分
    rewardPoints: {
        createList: 5,
        addToList: 2,
        shareList: 10,
        listMilestone: {
            10: 20,   // 10个项目奖励20分
            50: 50,   // 50个项目奖励50分
            100: 100  // 100个项目奖励100分
        }
    }
};

// 收藏管理器
const CollectionManager = {
    // 初始化用户收藏夹
    initializeUserCollections: function(userId) {
        const key = `user_collections_${userId}`;
        let collections = JSON.parse(localStorage.getItem(key));
        
        if (!collections) {
            // 创建默认收藏夹
            collections = CollectionConfig.defaultLists.map(list => ({
                ...list,
                userId: userId,
                items: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isPublic: false,
                followers: 0
            }));
            
            localStorage.setItem(key, JSON.stringify(collections));
        }
        
        return collections;
    },
    
    // 获取用户收藏夹
    getUserCollections: function(userId) {
        const key = `user_collections_${userId}`;
        const collections = JSON.parse(localStorage.getItem(key));
        return collections || this.initializeUserCollections(userId);
    },
    
    // 创建新收藏夹
    createCollection: function(userId, collectionData) {
        // 验证数据
        const validation = this.validateCollectionData(collectionData);
        if (!validation.isValid) {
            return Promise.reject(new Error(validation.message));
        }
        
        // 检查收藏夹数量限制
        const existingCollections = this.getUserCollections(userId);
        if (existingCollections.length >= CollectionConfig.maxUserLists) {
            return Promise.reject(new Error(`最多只能创建 ${CollectionConfig.maxUserLists} 个收藏夹`));
        }
        
        // 创建新收藏夹
        const newCollection = {
            id: Date.now().toString(),
            userId: userId,
            name: collectionData.name,
            description: collectionData.description || '',
            icon: collectionData.icon || 'fa-folder',
            color: collectionData.color || 'text-gray-600',
            type: collectionData.type || 'restaurant',
            items: [],
            isDefault: false,
            isPublic: collectionData.isPublic || false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            followers: 0
        };
        
        // 保存收藏夹
        existingCollections.push(newCollection);
        this.saveUserCollections(userId, existingCollections);
        
        // 奖励用户积分
        this.rewardUserForAction(userId, 'createList');
        
        console.log('✅ 创建收藏夹成功:', newCollection);
        return Promise.resolve(newCollection);
    },
    
    // 验证收藏夹数据
    validateCollectionData: function(collectionData) {
        if (!collectionData.name || collectionData.name.trim().length === 0) {
            return { isValid: false, message: '请输入收藏夹名称' };
        }
        
        if (collectionData.name.length > CollectionConfig.maxListNameLength) {
            return { isValid: false, message: `收藏夹名称不能超过 ${CollectionConfig.maxListNameLength} 个字` };
        }
        
        if (collectionData.description && collectionData.description.length > CollectionConfig.maxListDescriptionLength) {
            return { isValid: false, message: `收藏夹描述不能超过 ${CollectionConfig.maxListDescriptionLength} 个字` };
        }
        
        return { isValid: true };
    },
    
    // 保存用户收藏夹
    saveUserCollections: function(userId, collections) {
        const key = `user_collections_${userId}`;
        localStorage.setItem(key, JSON.stringify(collections));
    },
    
    // 添加到收藏夹
    addToCollection: function(userId, collectionId, itemData) {
        const collections = this.getUserCollections(userId);
        const collection = collections.find(c => c.id === collectionId);
        
        if (!collection) {
            return Promise.reject(new Error('收藏夹不存在'));
        }
        
        // 检查项目数量限制
        if (collection.items.length >= CollectionConfig.maxItemsPerList) {
            return Promise.reject(new Error(`收藏夹最多只能添加 ${CollectionConfig.maxItemsPerList} 个项目`));
        }
        
        // 检查是否已经存在
        const existingItem = collection.items.find(item => 
            item.type === itemData.type && item.id === itemData.id
        );
        
        if (existingItem) {
            return Promise.reject(new Error('该项目已经在收藏夹中了'));
        }
        
        // 创建新项目
        const newItem = {
            id: Date.now().toString(),
            type: itemData.type,
            data: itemData.data,
            note: itemData.note || '',
            addedAt: new Date().toISOString()
        };
        
        // 添加到收藏夹
        collection.items.push(newItem);
        collection.updatedAt = new Date().toISOString();
        
        this.saveUserCollections(userId, collections);
        
        // 奖励用户积分
        this.rewardUserForAction(userId, 'addToList');
        
        // 检查里程碑奖励
        this.checkMilestoneRewards(userId, collection);
        
        console.log('✅ 添加到收藏夹成功:', newItem);
        return Promise.resolve(newItem);
    },
    
    // 从收藏夹移除
    removeFromCollection: function(userId, collectionId, itemId) {
        const collections = this.getUserCollections(userId);
        const collection = collections.find(c => c.id === collectionId);
        
        if (!collection) {
            return Promise.reject(new Error('收藏夹不存在'));
        }
        
        const itemIndex = collection.items.findIndex(item => item.id === itemId);
        if (itemIndex === -1) {
            return Promise.reject(new Error('项目不存在'));
        }
        
        // 移除项目
        collection.items.splice(itemIndex, 1);
        collection.updatedAt = new Date().toISOString();
        
        this.saveUserCollections(userId, collections);
        
        console.log('✅ 从收藏夹移除成功:', itemId);
        return Promise.resolve();
    },
    
    // 检查里程碑奖励
    checkMilestoneRewards: function(userId, collection) {
        const itemCount = collection.items.length;
        
        for (const [milestone, points] of Object.entries(CollectionConfig.rewardPoints.listMilestone)) {
            if (itemCount === parseInt(milestone)) {
                const user = MockData.users.find(u => u.id === userId);
                if (user) {
                    user.points = (user.points || 0) + points;
                    showToast(`🎉 恭喜！收藏夹达到 ${milestone} 个项目，获得 ${points} 积分奖励！`, 'success');
                }
                break;
            }
        }
    },
    
    // 奖励用户积分
    rewardUserForAction: function(userId, action) {
        const points = CollectionConfig.rewardPoints[action];
        if (!points) return;
        
        const user = MockData.users.find(u => u.id === userId);
        if (user) {
            user.points = (user.points || 0) + points;
            console.log(`🎁 用户 ${user.username} 获得 ${points} 积分奖励`);
        }
    },
    
    // 获取收藏夹项目
    getCollectionItems: function(userId, collectionId, options = {}) {
        const collections = this.getUserCollections(userId);
        const collection = collections.find(c => c.id === collectionId);
        
        if (!collection) {
            return { items: [], total: 0 };
        }
        
        let items = [...collection.items];
        
        // 排序
        if (options.sortBy) {
            items.sort((a, b) => {
                switch (options.sortBy) {
                    case 'addedAt':
                        return new Date(b.addedAt) - new Date(a.addedAt);
                    case 'name':
                        return (a.data.name || '').localeCompare(b.data.name || '');
                    default:
                        return 0;
                }
            });
        }
        
        // 分页
        const page = options.page || 1;
        const limit = options.limit || 20;
        const start = (page - 1) * limit;
        const end = start + limit;
        
        return {
            items: items.slice(start, end),
            total: items.length,
            page,
            totalPages: Math.ceil(items.length / limit)
        };
    },
    
    // 搜索收藏夹项目
    searchCollectionItems: function(userId, collectionId, query) {
        const items = this.getCollectionItems(userId, collectionId);
        
        if (!query || query.trim().length === 0) {
            return items;
        }
        
        const searchTerm = query.toLowerCase();
        const filteredItems = items.items.filter(item => {
            const searchableText = [
                item.data.name || '',
                item.data.description || '',
                item.data.cuisine || '',
                item.data.location || '',
                item.note || ''
            ].join(' ').toLowerCase();
            
            return searchableText.includes(searchTerm);
        });
        
        return {
            items: filteredItems,
            total: filteredItems.length,
            page: 1,
            totalPages: 1
        };
    },
    
    // 分享收藏夹
    shareCollection: function(userId, collectionId) {
        const collections = this.getUserCollections(userId);
        const collection = collections.find(c => c.id === collectionId);
        
        if (!collection) {
            return Promise.reject(new Error('收藏夹不存在'));
        }
        
        // 生成分享链接
        const shareUrl = `${window.location.origin}/share/collection/${collectionId}`;
        const shareText = `查看我的收藏夹「${collection.name}」- 包含 ${collection.items.length} 个项目`;
        
        // 复制到剪贴板
        navigator.clipboard.writeText(shareUrl).then(() => {
            showToast('分享链接已复制到剪贴板', 'success');
            
            // 奖励用户积分
            this.rewardUserForAction(userId, 'shareList');
            
            // 更新分享统计
            collection.isPublic = true;
            collection.followers = (collection.followers || 0) + 1;
            collection.updatedAt = new Date().toISOString();
            
            this.saveUserCollections(userId, collections);
        }).catch(() => {
            showToast('复制链接失败，请手动复制', 'error');
        });
        
        return Promise.resolve(shareUrl);
    },
    
    // 导出收藏夹
    exportCollection: function(userId, collectionId, format = 'json') {
        const collections = this.getUserCollections(userId);
        const collection = collections.find(c => c.id === collectionId);
        
        if (!collection) {
            return Promise.reject(new Error('收藏夹不存在'));
        }
        
        const exportData = {
            name: collection.name,
            description: collection.description,
            createdAt: collection.createdAt,
            updatedAt: collection.updatedAt,
            items: collection.items.map(item => ({
                type: item.type,
                name: item.data.name,
                description: item.data.description,
                location: item.data.location,
                rating: item.data.rating,
                priceRange: item.data.priceRange,
                addedAt: item.addedAt,
                note: item.note
            }))
        };
        
        if (format === 'json') {
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `${collection.name}-收藏夹.json`;
            link.click();
            
            URL.revokeObjectURL(url);
        } else if (format === 'csv') {
            // 转换为CSV格式
            const headers = ['名称', '类型', '描述', '地点', '评分', '价格区间', '添加时间', '备注'];
            const csvContent = [
                headers.join(','),
                ...exportData.items.map(item => [
                    `"${item.name || ''}"`,
                    item.type,
                    `"${item.description || ''}"`,
                    `"${item.location || ''}"`,
                    item.rating || '',
                    item.priceRange || '',
                    item.addedAt,
                    `"${item.note || ''}"`
                ].join(','))
            ].join('\n');
            
            const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `${collection.name}-收藏夹.csv`;
            link.click();
            
            URL.revokeObjectURL(url);
        }
        
        return Promise.resolve(exportData);
    }
};

// 收藏夹UI组件
const CollectionUI = {
    // 渲染收藏夹管理界面
    renderCollectionManager: function(userId) {
        const collections = CollectionManager.getUserCollections(userId);
        
        return `
            <div class="max-w-6xl mx-auto p-6">
                <div class="flex items-center justify-between mb-8">
                    <h2 class="text-3xl font-bold text-gray-800">我的收藏夹</h2>
                    <button class="btn btn-primary" onclick="showCreateCollectionModal()">
                        <i class="fas fa-plus mr-2"></i>
                        创建收藏夹
                    </button>
                </div>
                
                <!-- 收藏夹统计 -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="bg-white rounded-lg shadow p-6 text-center">
                        <div class="text-3xl font-bold text-blue-600 mb-2">${collections.length}</div>
                        <div class="text-gray-600">收藏夹总数</div>
                    </div>
                    <div class="bg-white rounded-lg shadow p-6 text-center">
                        <div class="text-3xl font-bold text-green-600 mb-2">${collections.reduce((sum, c) => sum + c.items.length, 0)}</div>
                        <div class="text-gray-600">收藏项目</div>
                    </div>
                    <div class="bg-white rounded-lg shadow p-6 text-center">
                        <div class="text-3xl font-bold text-orange-600 mb-2">${collections.filter(c => c.isPublic).length}</div>
                        <div class="text-gray-600">公开收藏夹</div>
                    </div>
                </div>
                
                <!-- 收藏夹列表 -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${collections.map(collection => this.renderCollectionCard(collection)).join('')}
                </div>
            </div>
        `;
    },
    
    // 渲染收藏夹卡片
    renderCollectionCard: function(collection) {
        const itemCount = collection.items.length;
        const lastAdded = collection.items.length > 0 ? collection.items[collection.items.length - 1].addedAt : null;
        
        return `
            <div class="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div class="p-6">
                    <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center">
                            <i class="fas ${collection.icon} ${collection.color} text-2xl mr-3"></i>
                            <h3 class="text-xl font-bold text-gray-800">${collection.name}</h3>
                        </div>
                        ${collection.isDefault ? '<span class="badge badge-primary">默认</span>' : ''}
                    </div>
                    
                    <p class="text-gray-600 mb-4">${collection.description || '暂无描述'}</p>
                    
                    <div class="flex items-center justify-between mb-4">
                        <div class="text-sm text-gray-500">
                            <i class="fas fa-list mr-1"></i>
                            ${itemCount} 个项目
                        </div>
                        ${collection.isPublic ? `
                            <div class="text-sm text-gray-500">
                                <i class="fas fa-share mr-1"></i>
                                ${collection.followers || 0} 人关注
                            </div>
                        ` : ''}
                    </div>
                    
                    ${lastAdded ? `
                        <div class="text-sm text-gray-500 mb-4">
                            <i class="fas fa-clock mr-1"></i>
                            最近更新: ${new Date(lastAdded).toLocaleDateString()}
                        </div>
                    ` : ''}
                    
                    <div class="flex space-x-2">
                        <button class="btn btn-primary btn-sm flex-1" onclick="viewCollection('${collection.id}')">
                            <i class="fas fa-eye mr-1"></i>
                            查看
                        </button>
                        <button class="btn btn-outline btn-sm" onclick="shareCollection('${collection.id}')">
                            <i class="fas fa-share mr-1"></i>
                            分享
                        </button>
                        ${!collection.isDefault ? `
                            <button class="btn btn-outline btn-sm" onclick="editCollection('${collection.id}')">
                                <i class="fas fa-edit mr-1"></i>
                                编辑
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    },
    
    // 渲染收藏夹详情
    renderCollectionDetail: function(collection) {
        const items = CollectionManager.getCollectionItems(AppState.currentUser.id, collection.id);
        
        return `
            <div class="max-w-6xl mx-auto p-6">
                <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <div class="flex items-center justify-between mb-6">
                        <div class="flex items-center">
                            <i class="fas ${collection.icon} ${collection.color} text-3xl mr-4"></i>
                            <div>
                                <h2 class="text-3xl font-bold text-gray-800">${collection.name}</h2>
                                <p class="text-gray-600">${collection.description || '暂无描述'}</p>
                            </div>
                        </div>
                        <div class="flex space-x-2">
                            <button class="btn btn-outline" onclick="exportCollection('${collection.id}')">
                                <i class="fas fa-download mr-2"></i>
                                导出
                            </button>
                            <button class="btn btn-primary" onclick="shareCollection('${collection.id}')">
                                <i class="fas fa-share mr-2"></i>
                                分享
                            </button>
                        </div>
                    </div>
                    
                    <!-- 收藏夹统计 -->
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div class="text-center p-4 bg-gray-50 rounded-lg">
                            <div class="text-2xl font-bold text-blue-600">${items.total}</div>
                            <div class="text-gray-600">项目总数</div>
                        </div>
                        <div class="text-center p-4 bg-gray-50 rounded-lg">
                            <div class="text-2xl font-bold text-green-600">${collection.items.filter(item => item.type === 'restaurant').length}</div>
                            <div class="text-gray-600">餐厅</div>
                        </div>
                        <div class="text-center p-4 bg-gray-50 rounded-lg">
                            <div class="text-2xl font-bold text-orange-600">${collection.items.filter(item => item.type === 'dish').length}</div>
                            <div class="text-gray-600">菜品</div>
                        </div>
                        <div class="text-center p-4 bg-gray-50 rounded-lg">
                            <div class="text-2xl font-bold text-purple-600">${collection.items.filter(item => item.type === 'cuisine').length}</div>
                            <div class="text-gray-600">菜系</div>
                        </div>
                    </div>
                </div>
                
                <!-- 搜索和筛选 -->
                <div class="bg-white rounded-lg shadow p-6 mb-6">
                    <div class="flex flex-col md:flex-row gap-4">
                        <div class="flex-1">
                            <input type="text" placeholder="搜索收藏项目..." class="input input-bordered w-full" 
                                   oninput="searchCollectionItems('${collection.id}', this.value)">
                        </div>
                        <select class="select select-bordered" onchange="sortCollectionItems('${collection.id}', this.value)">
                            <option value="addedAt">按添加时间</option>
                            <option value="name">按名称</option>
                            <option value="rating">按评分</option>
                        </select>
                    </div>
                </div>
                
                <!-- 项目列表 -->
                <div id="collection-items-list">
                    ${this.renderCollectionItemsList(items.items, collection.id)}
                </div>
            </div>
        `;
    },
    
    // 渲染收藏项目列表
    renderCollectionItemsList: function(items, collectionId) {
        if (!items || items.length === 0) {
            return `
                <div class="bg-white rounded-lg shadow p-12 text-center">
                    <i class="fas fa-folder-open text-6xl text-gray-300 mb-4"></i>
                    <h4 class="text-xl font-semibold text-gray-600 mb-2">收藏夹为空</h4>
                    <p class="text-gray-500 mb-6">还没有添加任何项目到这个收藏夹</p>
                    <button class="btn btn-primary" onclick="showAddToCollectionModal('${collectionId}')">
                        <i class="fas fa-plus mr-2"></i>
                        添加项目
                    </button>
                </div>
            `;
        }
        
        return `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${items.map(item => this.renderCollectionItem(item, collectionId)).join('')}
            </div>
        `;
    },
    
    // 渲染单个收藏项目
    renderCollectionItem: function(item, collectionId) {
        const data = item.data;
        
        return `
            <div class="bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-300">
                <div class="p-6">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex-1">
                            <h4 class="text-lg font-bold text-gray-800 mb-2">${data.name}</h4>
                            <p class="text-gray-600 text-sm mb-2">${data.description || '暂无描述'}</p>
                            ${data.rating ? `
                                <div class="flex items-center mb-2">
                                    <div class="rating rating-sm">
                                        ${generateStarRating(data.rating)}
                                    </div>
                                    <span class="text-sm text-gray-600 ml-2">${data.rating}</span>
                                </div>
                            ` : ''}
                            ${data.location ? `
                                <div class="text-sm text-gray-500 mb-2">
                                    <i class="fas fa-map-marker-alt mr-1"></i>
                                    ${data.location}
                                </div>
                            ` : ''}
                            ${data.priceRange ? `
                                <div class="text-sm text-gray-500 mb-2">
                                    <i class="fas fa-coins mr-1"></i>
                                    ${data.priceRange}
                                </div>
                            ` : ''}
                        </div>
                        <div class="flex flex-col space-y-2 ml-4">
                            <button class="btn btn-ghost btn-sm" onclick="viewItemDetail('${item.id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-ghost btn-sm" onclick="editItemNote('${item.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-ghost btn-sm text-red-500" onclick="removeFromCollection('${collectionId}', '${item.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    
                    ${item.note ? `
                        <div class="bg-gray-50 rounded-lg p-3 mb-4">
                            <div class="text-sm text-gray-700">${item.note}</div>
                        </div>
                    ` : ''}
                    
                    <div class="flex items-center justify-between text-sm text-gray-500">
                        <div>
                            <i class="fas fa-clock mr-1"></i>
                            ${new Date(item.addedAt).toLocaleDateString()}
                        </div>
                        <div>
                            <i class="fas fa-tag mr-1"></i>
                            ${item.type}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // 渲染添加到收藏夹的模态框
    renderAddToCollectionModal: function(itemData) {
        const collections = CollectionManager.getUserCollections(AppState.currentUser.id);
        
        return `
            <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                    <div class="p-6">
                        <div class="flex items-center justify-between mb-6">
                            <h3 class="text-2xl font-bold text-gray-800">添加到收藏夹</h3>
                            <button class="btn btn-ghost btn-sm" onclick="closeModal()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <!-- 项目预览 -->
                        <div class="bg-gray-50 rounded-lg p-4 mb-6">
                            <h4 class="font-bold text-gray-800 mb-2">${itemData.data.name}</h4>
                            <p class="text-gray-600 text-sm">${itemData.data.description || '暂无描述'}</p>
                        </div>
                        
                        <!-- 收藏夹列表 -->
                        <div class="space-y-3 mb-6">
                            ${collections.map(collection => `
                                <div class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                                    <div class="flex items-center">
                                        <i class="fas ${collection.icon} ${collection.color} text-xl mr-3"></i>
                                        <div>
                                            <div class="font-semibold">${collection.name}</div>
                                            <div class="text-sm text-gray-600">${collection.items.length} 个项目</div>
                                        </div>
                                    </div>
                                    <button class="btn btn-primary btn-sm" onclick="addToCollection('${collection.id}', ${JSON.stringify(itemData).replace(/"/g, '&quot;')})">
                                        添加
                                    </button>
                                </div>
                            `).join('')}
                        </div>
                        
                        <!-- 创建新收藏夹 -->
                        <div class="border-t pt-4">
                            <button class="btn btn-outline w-full" onclick="showCreateCollectionModal()">
                                <i class="fas fa-plus mr-2"></i>
                                创建新收藏夹
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};

// 收藏夹相关函数
function showCollectionManager() {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        showAuthModal('login');
        return;
    }
    
    const content = CollectionUI.renderCollectionManager(AppState.currentUser.id);
    document.getElementById('main-content').innerHTML = content;
    
    // 更新页面标题
    document.title = '我的收藏夹 - 风味寻踪';
}

function viewCollection(collectionId) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        showAuthModal('login');
        return;
    }
    
    const collections = CollectionManager.getUserCollections(AppState.currentUser.id);
    const collection = collections.find(c => c.id === collectionId);
    
    if (!collection) {
        showToast('收藏夹不存在', 'error');
        return;
    }
    
    const content = CollectionUI.renderCollectionDetail(collection);
    document.getElementById('main-content').innerHTML = content;
    
    // 更新页面标题
    document.title = `${collection.name} - 风味寻踪`;
}

function showCreateCollectionModal() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div class="p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-2xl font-bold text-gray-800">创建收藏夹</h3>
                    <button class="btn btn-ghost btn-sm" onclick="closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <form onsubmit="createCollection(event)">
                    <div class="form-control mb-4">
                        <label class="label">
                            <span class="label-text">收藏夹名称</span>
                        </label>
                        <input type="text" id="collection-name" class="input input-bordered" required maxlength="50">
                    </div>
                    
                    <div class="form-control mb-4">
                        <label class="label">
                            <span class="label-text">描述</span>
                        </label>
                        <textarea id="collection-description" class="textarea textarea-bordered" rows="3" maxlength="200"></textarea>
                    </div>
                    
                    <div class="form-control mb-4">
                        <label class="label">
                            <span class="label-text">图标</span>
                        </label>
                        <div class="grid grid-cols-6 gap-2">
                            ${['fa-folder', 'fa-heart', 'fa-star', 'fa-bookmark', 'fa-flag', 'fa-home', 'fa-map-marker-alt', 'fa-utensils', 'fa-coffee', 'fa-glass-cheers', 'fa-pizza-slice', 'fa-cookie-bite'].map(icon => `
                                <button type="button" class="btn btn-outline btn-sm ${icon === 'fa-folder' ? 'btn-active' : ''}" onclick="selectCollectionIcon('${icon}', this)">
                                    <i class="fas ${icon}"></i>
                                </button>
                            `).join('')}
                        </div>
                        <input type="hidden" id="collection-icon" value="fa-folder">
                    </div>
                    
                    <div class="form-control mb-6">
                        <label class="label cursor-pointer">
                            <span class="label-text">公开收藏夹</span>
                            <input type="checkbox" id="collection-public" class="checkbox">
                        </label>
                    </div>
                    
                    <div class="flex space-x-2">
                        <button type="button" class="btn btn-ghost flex-1" onclick="closeModal()">取消</button>
                        <button type="submit" class="btn btn-primary flex-1">创建</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function selectCollectionIcon(icon, button) {
    // 移除其他按钮的激活状态
    document.querySelectorAll('.grid .btn').forEach(btn => btn.classList.remove('btn-active'));
    button.classList.add('btn-active');
    
    // 设置隐藏字段的值
    document.getElementById('collection-icon').value = icon;
}

function createCollection(event) {
    event.preventDefault();
    
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        return;
    }
    
    const collectionData = {
        name: document.getElementById('collection-name').value,
        description: document.getElementById('collection-description').value,
        icon: document.getElementById('collection-icon').value,
        isPublic: document.getElementById('collection-public').checked
    };
    
    CollectionManager.createCollection(AppState.currentUser.id, collectionData)
        .then(collection => {
            showToast('收藏夹创建成功！', 'success');
            closeModal();
            
            // 刷新收藏夹管理页面
            if (document.getElementById('main-content').innerHTML.includes('我的收藏夹')) {
                showCollectionManager();
            }
        })
        .catch(error => {
            showToast(error.message, 'error');
        });
}

function showAddToCollectionModal(collectionId, itemData) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        showAuthModal('login');
        return;
    }
    
    const modal = CollectionUI.renderAddToCollectionModal(itemData);
    document.body.insertAdjacentHTML('beforeend', modal);
}

function addToCollection(collectionId, itemData) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        return;
    }
    
    CollectionManager.addToCollection(AppState.currentUser.id, collectionId, itemData)
        .then(item => {
            showToast('添加成功！', 'success');
            closeModal();
            
            // 刷新收藏夹详情页面
            if (document.getElementById('main-content').innerHTML.includes('收藏夹详情')) {
                viewCollection(collectionId);
            }
        })
        .catch(error => {
            showToast(error.message, 'error');
        });
}

function removeFromCollection(collectionId, itemId) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        return;
    }
    
    if (confirm('确定要从收藏夹中移除这个项目吗？')) {
        CollectionManager.removeFromCollection(AppState.currentUser.id, collectionId, itemId)
            .then(() => {
                showToast('移除成功！', 'success');
                
                // 刷新收藏夹详情页面
                viewCollection(collectionId);
            })
            .catch(error => {
                showToast(error.message, 'error');
            });
    }
}

function shareCollection(collectionId) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        return;
    }
    
    CollectionManager.shareCollection(AppState.currentUser.id, collectionId)
        .then(shareUrl => {
            // 显示分享成功提示
            console.log('分享链接:', shareUrl);
        })
        .catch(error => {
            showToast(error.message, 'error');
        });
}

function exportCollection(collectionId, format = 'json') {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        return;
    }
    
    CollectionManager.exportCollection(AppState.currentUser.id, collectionId, format)
        .then(data => {
            showToast('导出成功！', 'success');
        })
        .catch(error => {
            showToast(error.message, 'error');
        });
}

function closeModal() {
    const modal = document.querySelector('.fixed.inset-0.bg-black');
    if (modal) {
        modal.remove();
    }
}

// 添加到收藏夹的快速操作
function addRestaurantToCollection(restaurantId) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        showAuthModal('login');
        return;
    }
    
    const restaurant = MockData.restaurants.find(r => r.id === restaurantId);
    if (!restaurant) {
        showToast('餐厅不存在', 'error');
        return;
    }
    
    const itemData = {
        type: 'restaurant',
        id: restaurantId,
        data: {
            name: restaurant.name,
            description: restaurant.description,
            location: restaurant.location,
            rating: restaurant.rating,
            priceRange: restaurant.priceRange,
            cuisine: restaurant.cuisine
        }
    };
    
    showAddToCollectionModal(null, itemData);
}

function addDishToCollection(dishId) {
    if (!AppState.currentUser) {
        showToast('请先登录', 'warning');
        showAuthModal('login');
        return;
    }
    
    const dish = MockData.dishes.find(d => d.id === dishId);
    if (!dish) {
        showToast('菜品不存在', 'error');
        return;
    }
    
    const itemData = {
        type: 'dish',
        id: dishId,
        data: {
            name: dish.name,
            description: dish.description,
            price: dish.price,
            rating: dish.rating,
            cuisine: dish.cuisine
        }
    };
    
    showAddToCollectionModal(null, itemData);
}

// 导出函数供其他模块使用
window.CollectionManager = CollectionManager;
window.CollectionUI = CollectionUI;
window.showCollectionManager = showCollectionManager;
window.viewCollection = viewCollection;
window.showCreateCollectionModal = showCreateCollectionModal;
window.createCollection = createCollection;
window.addToCollection = addToCollection;
window.removeFromCollection = removeFromCollection;
window.shareCollection = shareCollection;
window.exportCollection = exportCollection;
window.addRestaurantToCollection = addRestaurantToCollection;
window.addDishToCollection = addDishToCollection;