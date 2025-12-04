// 风味寻踪 - 餐厅展示和搜索系统
// Taste Trekker - Restaurant Display and Search System

// 餐厅搜索配置
const SearchConfig = {
    defaultFilters: {
        cuisine: '',
        priceRange: '',
        rating: 0,
        distance: 50,
        features: [],
        dietaryRestrictions: [],
        sortBy: 'rating', // rating, distance, price, popularity
        sortOrder: 'desc'
    },
    
    searchFields: ['name', 'cuisine', 'description', 'location', 'specialties', 'culturalStory'],
    
    // 搜索权重配置
    fieldWeights: {
        name: 1.0,
        cuisine: 0.8,
        description: 0.6,
        location: 0.4,
        specialties: 0.7,
        culturalStory: 0.3
    },
    
    // 模糊搜索配置
    fuzzySearch: {
        enabled: true,
        threshold: 0.6,
        maxDistance: 2
    }
};

// 餐厅搜索引擎
const RestaurantSearchEngine = {
    // 搜索餐厅
    searchRestaurants: function(query, filters = {}, options = {}) {
        console.log(`🔍 搜索餐厅: "${query}", 过滤器:`, filters);
        
        let results = MockData.restaurants;
        
        // 1. 文本搜索
        if (query && query.trim()) {
            results = this.performTextSearch(results, query.trim());
        }
        
        // 2. 应用过滤器
        results = this.applyFilters(results, filters);
        
        // 3. 排序结果
        results = this.sortResults(results, filters.sortBy, filters.sortOrder);
        
        // 4. 限制结果数量
        const limit = options.limit || 20;
        results = results.slice(0, limit);
        
        console.log(`✅ 找到 ${results.length} 个餐厅`);
        return results;
    },
    
    // 执行文本搜索
    performTextSearch: function(restaurants, query) {
        const searchTerms = this.tokenizeQuery(query);
        
        return restaurants.filter(restaurant => {
            let totalScore = 0;
            
            // 在每个字段中搜索
            SearchConfig.searchFields.forEach(field => {
                const fieldValue = restaurant[field] || '';
                const fieldScore = this.searchInField(fieldValue, searchTerms);
                totalScore += fieldScore * (SearchConfig.fieldWeights[field] || 0.5);
            });
            
            // 需要达到最低分数阈值
            return totalScore >= 0.3;
        }).map(restaurant => {
            // 添加搜索相关性分数
            let searchScore = 0;
            
            SearchConfig.searchFields.forEach(field => {
                const fieldValue = restaurant[field] || '';
                const fieldScore = this.searchInField(fieldValue, searchTerms);
                searchScore += fieldScore * (SearchConfig.fieldWeights[field] || 0.5);
            });
            
            return {
                ...restaurant,
                searchScore: searchScore,
                searchRelevance: this.calculateRelevance(searchScore)
            };
        }).sort((a, b) => b.searchScore - a.searchScore);
    },
    
    // 分词查询
    tokenizeQuery: function(query) {
        // 简单的分词实现
        return query.toLowerCase()
            .split(/\s+/)
            .filter(term => term.length > 1)
            .map(term => this.normalizeTerm(term));
    },
    
    // 标准化搜索词
    normalizeTerm: function(term) {
        // 移除标点符号
        return term.replace(/[^\w\s\u4e00-\u9fff]/g, '');
    },
    
    // 在字段中搜索
    searchInField: function(fieldValue, searchTerms) {
        if (!fieldValue) return 0;
        
        const normalizedField = this.normalizeTerm(fieldValue.toLowerCase());
        let maxScore = 0;
        
        searchTerms.forEach(term => {
            // 精确匹配
            if (normalizedField.includes(term)) {
                const score = this.calculateExactMatchScore(normalizedField, term);
                maxScore = Math.max(maxScore, score);
            }
            
            // 模糊匹配
            if (SearchConfig.fuzzySearch.enabled) {
                const fuzzyScore = this.calculateFuzzyMatchScore(normalizedField, term);
                maxScore = Math.max(maxScore, fuzzyScore * 0.7); // 模糊匹配分数打折扣
            }
        });
        
        return maxScore;
    },
    
    // 计算精确匹配分数
    calculateExactMatchScore: function(text, term) {
        let score = 0;
        
        // 完整词匹配
        const wordRegex = new RegExp(`\\b${term}\\b`, 'g');
        const wordMatches = text.match(wordRegex);
        if (wordMatches) {
            score += wordMatches.length * 1.0;
        }
        
        // 子串匹配
        const substringMatches = text.split(term).length - 1;
        if (substringMatches > 0) {
            score += substringMatches * 0.8;
        }
        
        // 开头匹配
        if (text.startsWith(term)) {
            score += 0.5;
        }
        
        return Math.min(score, 2.0); // 最高分数限制
    },
    
    // 计算模糊匹配分数
    calculateFuzzyMatchScore: function(text, term) {
        // 简化的模糊匹配：检查编辑距离
        const words = text.split(/\s+/);
        let maxScore = 0;
        
        words.forEach(word => {
            const distance = this.calculateLevenshteinDistance(word, term);
            if (distance <= SearchConfig.fuzzySearch.maxDistance) {
                const score = 1 - (distance / Math.max(word.length, term.length));
                maxScore = Math.max(maxScore, score);
            }
        });
        
        return maxScore;
    },
    
    // 计算编辑距离（Levenshtein distance）
    calculateLevenshteinDistance: function(str1, str2) {
        const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
        
        for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
        for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
        
        for (let j = 1; j <= str2.length; j++) {
            for (let i = 1; i <= str1.length; i++) {
                const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
                matrix[j][i] = Math.min(
                    matrix[j][i - 1] + 1,      // 删除
                    matrix[j - 1][i] + 1,      // 插入
                    matrix[j - 1][i - 1] + indicator // 替换
                );
            }
        }
        
        return matrix[str2.length][str1.length];
    },
    
    // 计算相关性
    calculateRelevance: function(score) {
        if (score >= 1.5) return 'high';
        if (score >= 0.8) return 'medium';
        return 'low';
    },
    
    // 应用过滤器
    applyFilters: function(restaurants, filters) {
        return restaurants.filter(restaurant => {
            // 菜系过滤
            if (filters.cuisine && filters.cuisine !== '') {
                if (restaurant.cuisine !== filters.cuisine) return false;
            }
            
            // 价格范围过滤
            if (filters.priceRange && filters.priceRange !== '') {
                if (!this.matchesPriceRange(restaurant.priceRange, filters.priceRange)) return false;
            }
            
            // 评分过滤
            if (filters.rating && filters.rating > 0) {
                if (restaurant.rating < filters.rating) return false;
            }
            
            // 距离过滤
            if (filters.distance && filters.distance < 50) {
                if (AppState.currentLocation) {
                    const distance = this.calculateDistance(
                        AppState.currentLocation.latitude,
                        AppState.currentLocation.longitude,
                        restaurant.coordinates[1],
                        restaurant.coordinates[0]
                    );
                    if (distance > filters.distance) return false;
                }
            }
            
            // 特色过滤
            if (filters.features && filters.features.length > 0) {
                const hasAllFeatures = filters.features.every(feature => 
                    restaurant.features.includes(feature)
                );
                if (!hasAllFeatures) return false;
            }
            
            // 饮食限制过滤
            if (filters.dietaryRestrictions && filters.dietaryRestrictions.length > 0) {
                const meetsAllRestrictions = filters.dietaryRestrictions.every(restriction => 
                    restaurant.dietaryOptions && restaurant.dietaryOptions.includes(restriction)
                );
                if (!meetsAllRestrictions) return false;
            }
            
            return true;
        });
    },
    
    // 匹配价格范围
    matchesPriceRange: function(restaurantPriceRange, filterPriceRange) {
        const restaurantLevel = this.parsePriceRange(restaurantPriceRange);
        return restaurantLevel === filterPriceRange;
    },
    
    // 解析价格范围
    parsePriceRange: function(priceRange) {
        if (priceRange.includes('20') || priceRange.includes('15')) return 'low';
        if (priceRange.includes('60') || priceRange.includes('80')) return 'medium';
        if (priceRange.includes('120') || priceRange.includes('150')) return 'high';
        return 'medium';
    },
    
    // 排序结果
    sortResults: function(restaurants, sortBy, sortOrder) {
        const sorted = [...restaurants];
        
        switch (sortBy) {
            case 'rating':
                sorted.sort((a, b) => sortOrder === 'desc' ? b.rating - a.rating : a.rating - b.rating);
                break;
                
            case 'distance':
                if (AppState.currentLocation) {
                    sorted.sort((a, b) => {
                        const distanceA = this.calculateDistance(
                            AppState.currentLocation.latitude,
                            AppState.currentLocation.longitude,
                            a.coordinates[1], a.coordinates[0]
                        );
                        const distanceB = this.calculateDistance(
                            AppState.currentLocation.latitude,
                            AppState.currentLocation.longitude,
                            b.coordinates[1], b.coordinates[0]
                        );
                        return sortOrder === 'desc' ? distanceB - distanceA : distanceA - distanceB;
                    });
                }
                break;
                
            case 'price':
                sorted.sort((a, b) => {
                    const priceA = this.parsePriceRange(a.priceRange);
                    const priceB = this.parsePriceRange(b.priceRange);
                    const priceOrder = { 'low': 1, 'medium': 2, 'high': 3 };
                    return sortOrder === 'desc' ? 
                        priceOrder[priceB] - priceOrder[priceA] : 
                        priceOrder[priceA] - priceOrder[priceB];
                });
                break;
                
            case 'popularity':
                sorted.sort((a, b) => sortOrder === 'desc' ? b.reviewCount - a.reviewCount : a.reviewCount - b.reviewCount);
                break;
                
            default:
                // 如果有搜索分数，按搜索分数排序
                sorted.sort((a, b) => (b.searchScore || 0) - (a.searchScore || 0));
        }
        
        return sorted;
    },
    
    // 计算距离
    calculateDistance: function(lat1, lon1, lat2, lon2) {
        const R = 6371; // 地球半径（公里）
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    },
    
    // 获取搜索建议
    getSearchSuggestions: function(query, limit = 8) {
        if (!query || query.trim().length < 2) return [];
        
        const searchTerm = query.toLowerCase();
        const suggestions = new Set();
        
        // 从餐厅数据中提取建议
        MockData.restaurants.forEach(restaurant => {
            // 餐厅名称
            if (restaurant.name.toLowerCase().includes(searchTerm)) {
                suggestions.add(restaurant.name);
            }
            
            // 菜系
            if (restaurant.cuisine.toLowerCase().includes(searchTerm)) {
                suggestions.add(restaurant.cuisine);
            }
            
            // 特色菜
            if (restaurant.specialties) {
                restaurant.specialties.forEach(specialty => {
                    if (specialty.toLowerCase().includes(searchTerm)) {
                        suggestions.add(specialty);
                    }
                });
            }
            
            // 地点
            if (restaurant.location.toLowerCase().includes(searchTerm)) {
                suggestions.add(restaurant.location);
            }
        });
        
        return Array.from(suggestions).slice(0, limit);
    },
    
    // 获取热门搜索
    getPopularSearches: function(limit = 10) {
        // 基于餐厅数据生成热门搜索
        const popularSearches = new Map();
        
        MockData.restaurants.forEach(restaurant => {
            // 统计菜系
            popularSearches.set(restaurant.cuisine, (popularSearches.get(restaurant.cuisine) || 0) + 1);
            
            // 统计特色菜
            if (restaurant.specialties) {
                restaurant.specialties.forEach(specialty => {
                    popularSearches.set(specialty, (popularSearches.get(specialty) || 0) + 1);
                });
            }
            
            // 统计地点
            popularSearches.set(restaurant.location, (popularSearches.get(restaurant.location) || 0) + 1);
        });
        
        return Array.from(popularSearches.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit)
            .map(([searchTerm]) => searchTerm);
    }
};

// 餐厅展示UI组件
const RestaurantDisplayUI = {
    // 渲染餐厅卡片
    renderRestaurantCard: function(restaurant, showDistance = true) {
        const distance = AppState.currentLocation ? 
            RestaurantSearchEngine.calculateDistance(
                AppState.currentLocation.latitude,
                AppState.currentLocation.longitude,
                restaurant.coordinates[1],
                restaurant.coordinates[0]
            ) : null;
        
        return `
            <div class="restaurant-card fade-in" onclick="showRestaurantDetail(${restaurant.id})">
                <div class="relative overflow-hidden">
                    <img src="${restaurant.image}" alt="${restaurant.name}" class="card-image">
                    <div class="absolute top-4 left-4">
                        ${restaurant.isRecommended ? '<span class="badge badge-secondary"><i class="fas fa-star mr-1"></i>推荐</span>' : ''}
                        ${restaurant.certifiedBy && restaurant.certifiedBy.length > 0 ? '<span class="hunter-badge ml-2"><i class="fas fa-medal mr-1"></i>认证</span>' : ''}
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
                        ${showDistance && distance ? `
                            <div class="text-sm text-gray-500">
                                <i class="fas fa-walking mr-1"></i>
                                ${RestaurantSearchEngine.formatDistance(distance)}
                            </div>
                        ` : ''}
                    </div>
                    
                    ${restaurant.specialties && restaurant.specialties.length > 0 ? `
                        <div class="mb-3">
                            <div class="flex flex-wrap gap-2">
                                ${restaurant.specialties.slice(0, 3).map(specialty => 
                                    `<span class="badge badge-outline badge-sm">${specialty}</span>`
                                ).join('')}
                                ${restaurant.specialties.length > 3 ? `<span class="text-xs text-gray-500">+${restaurant.specialties.length - 3}</span>` : ''}
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="flex items-center justify-between">
                        <div class="text-lg font-bold text-orange-600">
                            ${restaurant.priceRange}
                        </div>
                        <div class="flex items-center space-x-2">
                            <span class="text-sm text-gray-500">
                                <i class="fas fa-comment mr-1"></i>
                                ${restaurant.reviewCount}
                            </span>
                            <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); addToList(${restaurant.id})">
                                <i class="fas fa-plus mr-1"></i>收藏
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // 渲染餐厅列表
    renderRestaurantList: function(restaurants, title = '餐厅列表', emptyMessage = '没有找到符合条件的餐厅') {
        if (!restaurants || restaurants.length === 0) {
            return `
                <div class="text-center py-12">
                    <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
                    <h4 class="text-xl font-semibold text-gray-600 mb-2">${emptyMessage}</h4>
                    <p class="text-gray-500 mb-4">试试调整搜索条件或过滤器</p>
                    <button class="btn btn-primary" onclick="clearSearchFilters()">
                        <i class="fas fa-redo mr-1"></i>清除筛选
                    </button>
                </div>
            `;
        }
        
        return `
            <div class="mb-8">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-2xl font-bold text-gray-800">${title}</h3>
                    <span class="text-gray-600">找到 ${restaurants.length} 家餐厅</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${restaurants.map(restaurant => this.renderRestaurantCard(restaurant)).join('')}
                </div>
            </div>
        `;
    },
    
    // 渲染餐厅详情
    renderRestaurantDetail: function(restaurant) {
        const distance = AppState.currentLocation ? 
            RestaurantSearchEngine.calculateDistance(
                AppState.currentLocation.latitude,
                AppState.currentLocation.longitude,
                restaurant.coordinates[1],
                restaurant.coordinates[0]
            ) : null;
        
        return `
            <div class="restaurant-detail max-w-4xl mx-auto">
                <div class="relative mb-8">
                    <img src="${restaurant.image}" alt="${restaurant.name}" class="w-full h-64 object-cover rounded-lg">
                    <div class="absolute top-4 left-4">
                        ${restaurant.isRecommended ? '<span class="badge badge-secondary badge-lg"><i class="fas fa-star mr-2"></i>推荐餐厅</span>' : ''}
                        ${restaurant.certifiedBy && restaurant.certifiedBy.length > 0 ? '<span class="hunter-badge ml-3"><i class="fas fa-medal mr-2"></i>风味猎人认证</span>' : ''}
                    </div>
                    <button class="btn btn-circle btn-ghost absolute top-4 right-4" onclick="closeRestaurantDetail()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="bg-white rounded-lg shadow-lg p-8">
                    <div class="flex justify-between items-start mb-6">
                        <div>
                            <h1 class="text-4xl font-bold text-gray-800 mb-2">${restaurant.name}</h1>
                            <div class="flex items-center mb-2">
                                <span class="rating-stars text-2xl mr-2">
                                    ${generateStarRating(restaurant.rating)}
                                </span>
                                <span class="text-2xl font-bold text-gray-700">${restaurant.rating}</span>
                                <span class="text-gray-500 ml-2">(${restaurant.reviewCount} 条评价)</span>
                            </div>
                            <div class="flex items-center text-gray-600">
                                <i class="fas fa-map-marker-alt mr-2"></i>
                                <span>${restaurant.location}</span>
                                ${distance ? `<span class="mx-2">•</span><span><i class="fas fa-walking mr-1"></i>${RestaurantSearchEngine.formatDistance(distance)}</span>` : ''}
                            </div>
                        </div>
                        <div class="text-right">
                            <div class="text-3xl font-bold text-orange-600 mb-2">${restaurant.priceRange}</div>
                            <span class="cuisine-tag text-lg">${restaurant.cuisine}</span>
                        </div>
                    </div>
                    
                    <div class="divider"></div>
                    
                    <div class="mb-6">
                        <h3 class="text-xl font-bold text-gray-800 mb-3">餐厅介绍</h3>
                        <p class="text-gray-700 leading-relaxed">${restaurant.description}</p>
                    </div>
                    
                    ${restaurant.specialties && restaurant.specialties.length > 0 ? `
                        <div class="mb-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-3">招牌菜品</h3>
                            <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                                ${restaurant.specialties.map(specialty => `
                                    <div class="badge badge-outline badge-lg py-3">
                                        <i class="fas fa-utensils mr-2"></i>
                                        ${specialty}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${restaurant.features && restaurant.features.length > 0 ? `
                        <div class="mb-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-3">餐厅特色</h3>
                            <div class="flex flex-wrap gap-3">
                                ${restaurant.features.map(feature => `
                                    <span class="badge badge-primary badge-outline">
                                        <i class="fas fa-check mr-1"></i>
                                        ${feature}
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${restaurant.culturalStory ? `
                        <div class="mb-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-3">文化故事</h3>
                            <div class="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-lg">
                                <p class="text-gray-700 leading-relaxed">${restaurant.culturalStory}</p>
                            </div>
                        </div>
                    ` : ''}
                    
                    ${restaurant.dietaryOptions && restaurant.dietaryOptions.length > 0 ? `
                        <div class="mb-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-3">饮食选择</h3>
                            <div class="flex flex-wrap gap-3">
                                ${restaurant.dietaryOptions.map(option => `
                                    <span class="badge badge-success badge-outline">
                                        <i class="fas fa-leaf mr-1"></i>
                                        ${option}
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${restaurant.certifiedBy && restaurant.certifiedBy.length > 0 ? `
                        <div class="mb-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-3">认证猎人</h3>
                            <div class="space-y-3">
                                ${restaurant.certifiedBy.map(hunter => `
                                    <div class="flex items-center p-3 bg-yellow-50 rounded-lg">
                                        <img src="${hunter.avatar}" alt="${hunter.name}" class="w-12 h-12 rounded-full mr-3">
                                        <div>
                                            <div class="font-bold text-gray-800">${hunter.name}</div>
                                            <div class="text-sm text-gray-600">${hunter.certification}</div>
                                        </div>
                                        <div class="ml-auto text-yellow-600">
                                            <i class="fas fa-medal text-xl"></i>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="flex justify-between items-center pt-6 border-t">
                        <div class="flex space-x-3">
                            <button class="btn btn-primary" onclick="showRestaurantOnMap(${restaurant.id})">
                                <i class="fas fa-map mr-2"></i>查看地图
                            </button>
                            <button class="btn btn-outline" onclick="shareRestaurant(${restaurant.id})">
                                <i class="fas fa-share mr-2"></i>分享
                            </button>
                        </div>
                        <button class="btn btn-accent" onclick="addToList(${restaurant.id})">
                            <i class="fas fa-plus mr-2"></i>添加到清单
                        </button>
                    </div>
                </div>
                
                <div class="mt-8">
                    <h3 class="text-2xl font-bold text-gray-800 mb-6">用户评价</h3>
                    <div id="restaurant-reviews">
                        ${renderRestaurantReviews(restaurant.id)}
                    </div>
                </div>
            </div>
        `;
    },
    
    // 渲染搜索界面
    renderSearchInterface: function() {
        return `
            <div class="container mx-auto px-4 py-8">
                <div class="max-w-6xl mx-auto">
                    <div class="text-center mb-8">
                        <h2 class="text-4xl font-bold text-gray-800 mb-4">🔍 发现美食</h2>
                        <p class="text-gray-600 max-w-2xl mx-auto">
                            搜索您心仪的餐厅，发现地道美味
                        </p>
                    </div>
                    
                    <!-- 搜索栏 -->
                    <div class="mb-8">
                        <div class="relative max-w-2xl mx-auto">
                            <input 
                                type="text" 
                                id="search-input" 
                                placeholder="搜索餐厅、菜系、菜品..." 
                                class="input input-bordered input-lg w-full pr-12"
                                oninput="handleSearchInput(this.value)"
                                onkeypress="handleSearchKeypress(event)"
                            >
                            <button class="btn btn-ghost btn-circle absolute right-2 top-2" onclick="performSearch()">
                                <i class="fas fa-search text-xl"></i>
                            </button>
                        </div>
                        
                        <!-- 搜索建议 -->
                        <div id="search-suggestions" class="hidden max-w-2xl mx-auto mt-2"></div>
                    </div>
                    
                    <!-- 过滤器 -->
                    <div class="mb-8">
                        <div class="bg-white rounded-lg shadow-lg p-6">
                            <h3 class="text-lg font-bold text-gray-800 mb-4">筛选条件</h3>
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div>
                                    <label class="label">
                                        <span class="label-text">菜系</span>
                                    </label>
                                    <select class="select select-bordered w-full" id="filter-cuisine" onchange="applyFilters()">
                                        <option value="">全部菜系</option>
                                        ${getCuisineOptions().map(cuisine => `<option value="${cuisine}">${cuisine}</option>`).join('')}
                                    </select>
                                </div>
                                
                                <div>
                                    <label class="label">
                                        <span class="label-text">价格范围</span>
                                    </label>
                                    <select class="select select-bordered w-full" id="filter-price" onchange="applyFilters()">
                                        <option value="">全部价格</option>
                                        <option value="low">平价 (¥20-40)</option>
                                        <option value="medium">中档 (¥40-80)</option>
                                        <option value="high">高档 (¥80+)</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label class="label">
                                        <span class="label-text">最低评分</span>
                                    </label>
                                    <select class="select select-bordered w-full" id="filter-rating" onchange="applyFilters()">
                                        <option value="0">不限</option>
                                        <option value="4">4.0+</option>
                                        <option value="4.5">4.5+</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label class="label">
                                        <span class="label-text">排序方式</span>
                                    </label>
                                    <select class="select select-bordered w-full" id="filter-sort" onchange="applyFilters()">
                                        <option value="rating-desc">评分最高</option>
                                        <option value="distance-asc">距离最近</option>
                                        <option value="price-asc">价格最低</option>
                                        <option value="popularity-desc">最受欢迎</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="flex justify-between items-center mt-6">
                                <div class="flex space-x-3">
                                    <button class="btn btn-outline" onclick="clearSearchFilters()">
                                        <i class="fas fa-redo mr-2"></i>清除筛选
                                    </button>
                                    <button class="btn btn-ghost" onclick="showAdvancedFilters()">
                                        <i class="fas fa-filter mr-2"></i>高级筛选
                                    </button>
                                </div>
                                <div class="text-sm text-gray-600">
                                    <i class="fas fa-info-circle mr-1"></i>
                                    找到 <span id="search-results-count">0</span> 家餐厅
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 搜索结果 -->
                    <div id="search-results">
                        <div class="text-center py-12">
                            <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
                            <h4 class="text-xl font-semibold text-gray-600 mb-2">开始搜索</h4>
                            <p class="text-gray-500">输入餐厅名称、菜系或菜品来发现美食</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};

// 获取菜系选项
function getCuisineOptions() {
    const cuisines = new Set();
    MockData.restaurants.forEach(restaurant => {
        cuisines.add(restaurant.cuisine);
    });
    return Array.from(cuisines).sort();
}

// 搜索相关函数
function handleSearchInput(value) {
    const suggestionsDiv = document.getElementById('search-suggestions');
    
    if (value.trim().length < 2) {
        suggestionsDiv.classList.add('hidden');
        return;
    }
    
    // 获取搜索建议
    const suggestions = RestaurantSearchEngine.getSearchSuggestions(value);
    
    if (suggestions.length > 0) {
        suggestionsDiv.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg border">
                ${suggestions.map(suggestion => `
                    <div class="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0" 
                         onclick="selectSearchSuggestion('${suggestion}')">
                        <i class="fas fa-search mr-2 text-gray-400"></i>
                        ${suggestion}
                    </div>
                `).join('')}
            </div>
        `;
        suggestionsDiv.classList.remove('hidden');
    } else {
        suggestionsDiv.classList.add('hidden');
    }
}

function handleSearchKeypress(event) {
    if (event.key === 'Enter') {
        performSearch();
    }
}

function selectSearchSuggestion(suggestion) {
    document.getElementById('search-input').value = suggestion;
    document.getElementById('search-suggestions').classList.add('hidden');
    performSearch();
}

function performSearch() {
    const query = document.getElementById('search-input').value;
    const filters = getCurrentFilters();
    
    console.log(`🔍 执行搜索: "${query}", 过滤器:`, filters);
    
    // 显示加载状态
    document.getElementById('search-results').innerHTML = `
        <div class="text-center py-12">
            <div class="loading-spinner mx-auto mb-4"></div>
            <p class="text-gray-600">正在搜索餐厅...</p>
        </div>
    `;
    
    // 模拟搜索延迟
    setTimeout(() => {
        const results = RestaurantSearchEngine.searchRestaurants(query, filters);
        displaySearchResults(results);
        
        // 记录搜索行为
        if (AppState.currentUser) {
            recordUserAction(AppState.currentUser.id, 'search', {
                query: query,
                filters: filters,
                resultCount: results.length
            });
        }
    }, 500);
}

function getCurrentFilters() {
    const filters = { ...SearchConfig.defaultFilters };
    
    const cuisine = document.getElementById('filter-cuisine')?.value;
    const price = document.getElementById('filter-price')?.value;
    const rating = parseFloat(document.getElementById('filter-rating')?.value || '0');
    const sortValue = document.getElementById('filter-sort')?.value || 'rating-desc';
    
    if (cuisine) filters.cuisine = cuisine;
    if (price) filters.priceRange = price;
    if (rating > 0) filters.rating = rating;
    
    // 解析排序参数
    const [sortBy, sortOrder] = sortValue.split('-');
    filters.sortBy = sortBy;
    filters.sortOrder = sortOrder;
    
    return filters;
}

function displaySearchResults(results) {
    document.getElementById('search-results-count').textContent = results.length;
    document.getElementById('search-results').innerHTML = RestaurantDisplayUI.renderRestaurantList(
        results, 
        '搜索结果', 
        '没有找到符合条件的餐厅，试试调整搜索条件'
    );
}

function applyFilters() {
    performSearch();
}

function clearSearchFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('filter-cuisine').value = '';
    document.getElementById('filter-price').value = '';
    document.getElementById('filter-rating').value = '0';
    document.getElementById('filter-sort').value = 'rating-desc';
    
    document.getElementById('search-suggestions').classList.add('hidden');
    document.getElementById('search-results').innerHTML = `
        <div class="text-center py-12">
            <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
            <h4 class="text-xl font-semibold text-gray-600 mb-2">开始搜索</h4>
            <p class="text-gray-500">输入餐厅名称、菜系或菜品来发现美食</p>
        </div>
    `;
    document.getElementById('search-results-count').textContent = '0';
}

function showAdvancedFilters() {
    showToast('高级筛选功能开发中...', 'info');
}

function showRestaurantDetail(restaurantId) {
    console.log(`📋 显示餐厅详情: ${restaurantId}`);
    
    const restaurant = MockData.restaurants.find(r => r.id === restaurantId);
    if (!restaurant) {
        console.error('❌ 餐厅未找到:', restaurantId);
        return;
    }
    
    console.log(`📋 找到餐厅: ${restaurant.name}`);
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div class="relative">
                <img src="${restaurant.image}" alt="${restaurant.name}" class="w-full h-64 object-cover">
                <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="p-6">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h2 class="text-3xl font-bold text-gray-800">${restaurant.name}</h2>
                        <p class="text-gray-600">${restaurant.cuisine} • ${restaurant.price}</p>
                    </div>
                    <div class="flex space-x-2">
                        <button onclick="addToList(${restaurant.id})" class="btn btn-secondary">
                            <i class="fas fa-heart mr-2"></i>收藏
                        </button>
                        <button onclick="showNavigation('${restaurant.location}')" class="btn btn-primary">
                            <i class="fas fa-directions mr-2"></i>导航
                        </button>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <h3 class="text-xl font-semibold mb-3">餐厅信息</h3>
                        <div class="space-y-2">
                            <p><i class="fas fa-map-marker-alt mr-2 text-red-500"></i>${restaurant.location}</p>
                            <p><i class="fas fa-phone mr-2 text-blue-500"></i>${restaurant.phone}</p>
                            <p><i class="fas fa-clock mr-2 text-green-500"></i>${restaurant.hours}</p>
                            <p><i class="fas fa-star mr-2 text-yellow-500"></i>${restaurant.rating} (${restaurant.reviewCount} 评价)</p>
                        </div>
                    </div>
                    <div>
                        <h3 class="text-xl font-semibold mb-3">特色菜品</h3>
                        <div class="flex flex-wrap gap-2">
                            ${restaurant.specialties.map(specialty => `<span class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">${specialty}</span>`).join('')}
                        </div>
                    </div>
                </div>
                
                <div class="mb-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">用户评价</h3>
                        <button onclick="showReviewModal(${restaurant.id})" class="btn btn-primary">
                            <i class="fas fa-edit mr-2"></i>写评价
                        </button>
                    </div>
                    <div id="reviews-container" class="space-y-4">
                        ${renderRestaurantReviews(restaurant.id)}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    console.log('📋 餐厅详情模态框已创建');
}

function closeRestaurantDetail() {
    const modal = document.querySelector('.fixed.inset-0.bg-black');
    if (modal) {
        modal.remove();
    }
}

function showRestaurantOnMap(restaurantId) {
    showToast('地图功能开发中...', 'info');
}

function shareRestaurant(restaurantId) {
    const restaurant = MockData.restaurants.find(r => r.id === restaurantId);
    if (restaurant && navigator.share) {
        navigator.share({
            title: restaurant.name,
            text: restaurant.description,
            url: window.location.href
        }).then(() => {
            showToast('分享成功！', 'success');
        }).catch(() => {
            showToast('分享失败', 'error');
        });
    } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href).then(() => {
            showToast('链接已复制到剪贴板', 'success');
        });
    }
}

function renderRestaurantReviews(restaurantId) {
    console.log(`📋 渲染餐厅评论: ${restaurantId}`);
    
    try {
        const reviews = MockData.reviews.filter(r => r.restaurantId === restaurantId);
        console.log(`📋 找到 ${reviews.length} 条评论`);
        
        if (reviews.length === 0) {
            return `
                <div class="text-center py-8">
                    <i class="fas fa-comment-slash text-4xl text-gray-300 mb-4"></i>
                    <p class="text-gray-600">暂无评价</p>
                    <button class="btn btn-primary mt-4" onclick="showReviewModal(${restaurantId})">
                        <i class="fas fa-edit mr-2"></i>写第一个评价
                    </button>
                </div>
            `;
        }
        
        return reviews.map(review => `
            <div class="bg-gray-50 rounded-lg p-4 mb-4 border">
                <div class="flex items-start justify-between mb-3">
                    <div class="flex items-center">
                        <img src="${review.user.avatar || 'https://via.placeholder.com/48'}" alt="${review.user.name}" class="w-12 h-12 rounded-full mr-3">
                        <div>
                            <div class="font-bold text-gray-800">${review.user.name}</div>
                            <div class="text-sm text-gray-600">${review.timestamp}</div>
                        </div>
                    </div>
                    <div class="rating-stars">
                        ${generateStarRating(review.rating)}
                    </div>
                </div>
                <p class="text-gray-700 mb-3">${review.comment}</p>
                <div class="flex items-center justify-between text-sm text-gray-500">
                    <div class="flex space-x-4">
                        <button class="hover:text-blue-500" onclick="voteReviewHelpful(${review.id}, true)">
                            <i class="fas fa-thumbs-up mr-1"></i>有用 (${review.helpfulVotes || 0})
                        </button>
                        <button class="hover:text-red-500" onclick="voteReviewHelpful(${review.id}, false)">
                            <i class="fas fa-thumbs-down mr-1"></i>无用 (${review.unhelpfulVotes || 0})
                        </button>
                    </div>
                    <span>${review.timestamp}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('❌ 渲染评论失败:', error);
        return `
            <div class="text-center py-8">
                <i class="fas fa-exclamation-triangle text-4xl text-red-300 mb-4"></i>
                <p class="text-red-600">评论加载失败，请稍后重试</p>
            </div>
        `;
    }
}

// 辅助函数
RestaurantSearchEngine.formatDistance = function(distance) {
    if (distance < 1) {
        return Math.round(distance * 1000) + 'm';
    }
    return distance.toFixed(1) + 'km';
};

// 导出函数供其他模块使用
window.RestaurantSearchEngine = RestaurantSearchEngine;
window.RestaurantDisplayUI = RestaurantDisplayUI;
window.showRestaurantDetail = showRestaurantDetail;
window.closeRestaurantDetail = closeRestaurantDetail;
window.performSearch = performSearch;