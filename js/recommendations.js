// 风味寻踪 - 推荐系统
// Taste Trekker - Recommendation System

// 推荐算法配置
const RecommendationConfig = {
    weights: {
        userPreference: 0.3,      // 用户偏好权重
        rating: 0.25,             // 评分权重
        distance: 0.2,            // 距离权重
        hunterCertified: 0.15,    // 猎人认证权重
        popularity: 0.1           // 流行度权重
    },
    maxDistance: 50,              // 最大距离（公里）
    minRating: 3.5,               // 最低评分
    maxRecommendations: 20         // 最大推荐数量
};

// 用户偏好学习
const UserPreferenceLearning = {
    // 学习用户行为模式
    learnFromUserBehavior: function(userId, behavior) {
        console.log(`🧠 学习用户 ${userId} 的行为模式`);
        
        const user = MockData.users.find(u => u.id === userId);
        if (!user) return;
        
        // 分析用户行为
        const analysis = this.analyzeBehavior(behavior);
        
        // 更新用户偏好
        this.updateUserPreferences(user, analysis);
        
        // 保存学习结果
        this.saveLearningResults(userId, analysis);
    },
    
    // 分析用户行为
    analyzeBehavior: function(behavior) {
        const analysis = {
            preferredCuisines: {},
            preferredPriceRange: 'medium',
            preferredFeatures: {},
            visitPatterns: {
                timeOfDay: {},
                dayOfWeek: {},
                seasonality: {}
            }
        };
        
        // 分析访问历史
        behavior.visitHistory.forEach(visit => {
            const restaurant = MockData.restaurants.find(r => r.id === visit.restaurantId);
            if (restaurant) {
                // 菜系偏好
                analysis.preferredCuisines[restaurant.cuisine] = 
                    (analysis.preferredCuisines[restaurant.cuisine] || 0) + 1;
                
                // 价格偏好
                this.analyzePricePreference(analysis, restaurant.priceRange);
                
                // 特征偏好
                restaurant.features.forEach(feature => {
                    analysis.preferredFeatures[feature] = 
                        (analysis.preferredFeatures[feature] || 0) + 1;
                });
                
                // 访问模式
                this.analyzeVisitPattern(analysis, visit.timestamp);
            }
        });
        
        // 分析评价历史
        behavior.reviewHistory.forEach(review => {
            if (review.rating >= 4) {
                const restaurant = MockData.restaurants.find(r => r.id === review.restaurantId);
                if (restaurant) {
                    analysis.preferredCuisines[restaurant.cuisine] = 
                        (analysis.preferredCuisines[restaurant.cuisine] || 0) + 2;
                }
            }
        });
        
        return analysis;
    },
    
    // 分析价格偏好
    analyzePricePreference: function(analysis, priceRange) {
        const priceLevel = this.parsePriceRange(priceRange);
        if (analysis.pricePreferences) {
            analysis.pricePreferences[priceLevel] = (analysis.pricePreferences[priceLevel] || 0) + 1;
        } else {
            analysis.pricePreferences = { [priceLevel]: 1 };
        }
    },
    
    // 分析访问模式
    analyzeVisitPattern: function(analysis, timestamp) {
        const date = new Date(timestamp);
        const hour = date.getHours();
        const day = date.getDay();
        const month = date.getMonth();
        
        // 时间段
        let timeOfDay;
        if (hour < 11) timeOfDay = 'morning';
        else if (hour < 15) timeOfDay = 'lunch';
        else if (hour < 18) timeOfDay = 'afternoon';
        else timeOfDay = 'dinner';
        
        analysis.visitPatterns.timeOfDay[timeOfDay] = 
            (analysis.visitPatterns.timeOfDay[timeOfDay] || 0) + 1;
        
        // 星期
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        analysis.visitPatterns.dayOfWeek[days[day]] = 
            (analysis.visitPatterns.dayOfWeek[days[day]] || 0) + 1;
        
        // 季节
        let season;
        if (month < 3) season = 'winter';
        else if (month < 6) season = 'spring';
        else if (month < 9) season = 'summer';
        else season = 'autumn';
        
        analysis.visitPatterns.seasonality[season] = 
            (analysis.visitPatterns.seasonality[season] || 0) + 1;
    },
    
    // 解析价格区间
    parsePriceRange: function(priceRange) {
        if (priceRange.includes('20') || priceRange.includes('15')) return 'low';
        if (priceRange.includes('60') || priceRange.includes('80')) return 'medium';
        if (priceRange.includes('120') || priceRange.includes('150')) return 'high';
        return 'medium';
    },
    
    // 更新用户偏好
    updateUserPreferences: function(user, analysis) {
        if (!user.preferences) user.preferences = {};
        
        // 更新菜系偏好
        const sortedCuisines = Object.entries(analysis.preferredCuisines)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([cuisine]) => cuisine);
        
        user.preferences.cuisines = sortedCuisines;
        
        // 更新价格偏好
        if (analysis.pricePreferences) {
            const sortedPrices = Object.entries(analysis.pricePreferences)
                .sort((a, b) => b[1] - a[1]);
            
            if (sortedPrices.length > 0) {
                user.preferences.priceRange = sortedPrices[0][0];
            }
        }
        
        // 更新访问模式
        user.preferences.visitPatterns = analysis.visitPatterns;
        
        console.log(`✅ 用户 ${user.username} 的偏好已更新`, user.preferences);
    },
    
    // 保存学习结果
    saveLearningResults: function(userId, analysis) {
        const key = `user_learning_${userId}`;
        const data = {
            userId: userId,
            analysis: analysis,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem(key, JSON.stringify(data));
    }
};

// 推荐引擎
const RecommendationEngine = {
    // 生成个性化推荐
    generateRecommendations: function(userId, options = {}) {
        console.log(`🎯 为用户 ${userId} 生成个性化推荐`);
        
        const user = MockData.users.find(u => u.id === userId);
        const allRestaurants = MockData.restaurants;
        
        // 计算每个餐厅的推荐分数
        const scoredRestaurants = allRestaurants.map(restaurant => {
            const score = this.calculateRecommendationScore(restaurant, user, options);
            return { ...restaurant, recommendationScore: score };
        });
        
        // 按分数排序
        const sortedRestaurants = scoredRestaurants
            .sort((a, b) => b.recommendationScore - a.recommendationScore)
            .slice(0, RecommendationConfig.maxRecommendations);
        
        // 应用多样性算法
        const diverseRecommendations = this.applyDiversityAlgorithm(sortedRestaurants);
        
        console.log(`✅ 生成 ${diverseRecommendations.length} 个推荐`);
        return diverseRecommendations;
    },
    
    // 计算推荐分数
    calculateRecommendationScore: function(restaurant, user, options) {
        let score = 0;
        const weights = RecommendationConfig.weights;
        
        // 1. 用户偏好分数
        const preferenceScore = this.calculatePreferenceScore(restaurant, user);
        score += preferenceScore * weights.userPreference;
        
        // 2. 评分分数
        const ratingScore = this.calculateRatingScore(restaurant);
        score += ratingScore * weights.rating;
        
        // 3. 距离分数
        const distanceScore = this.calculateDistanceScore(restaurant, user);
        score += distanceScore * weights.distance;
        
        // 4. 猎人认证分数
        const hunterScore = this.calculateHunterScore(restaurant);
        score += hunterScore * weights.hunterCertified;
        
        // 5. 流行度分数
        const popularityScore = this.calculatePopularityScore(restaurant);
        score += popularityScore * weights.popularity;
        
        // 6. 时间上下文分数
        const contextScore = this.calculateContextScore(restaurant, user);
        score += contextScore * 0.1; // 额外的上下文权重
        
        return Math.round(score * 100) / 100;
    },
    
    // 计算用户偏好分数
    calculatePreferenceScore: function(restaurant, user) {
        if (!user || !user.preferences) return 0.5;
        
        let score = 0;
        let factors = 0;
        
        // 菜系偏好
        if (user.preferences.cuisines && user.preferences.cuisines.length > 0) {
            const cuisineMatch = user.preferences.cuisines.includes(restaurant.cuisine);
            score += cuisineMatch ? 1 : 0.3;
            factors++;
        }
        
        // 价格偏好
        if (user.preferences.priceRange) {
            const restaurantPriceLevel = this.parsePriceRange(restaurant.priceRange);
            const priceMatch = user.preferences.priceRange === restaurantPriceLevel;
            score += priceMatch ? 1 : 0.5;
            factors++;
        }
        
        // 特征偏好
        if (user.preferences.preferredFeatures) {
            const featureMatches = restaurant.features.filter(feature => 
                user.preferences.preferredFeatures.includes(feature)
            ).length;
            score += featureMatches > 0 ? 0.8 + (featureMatches * 0.1) : 0.4;
            factors++;
        }
        
        return factors > 0 ? score / factors : 0.5;
    },
    
    // 计算评分分数
    calculateRatingScore: function(restaurant) {
        if (restaurant.rating < RecommendationConfig.minRating) {
            return 0;
        }
        
        // 评分越高，分数越高
        const normalizedRating = Math.min(restaurant.rating / 5, 1);
        
        // 考虑评价数量（避免只有很少评价的餐厅获得高分）
        const reviewCountFactor = Math.min(restaurant.reviewCount / 50, 1);
        
        return normalizedRating * (0.7 + reviewCountFactor * 0.3);
    },
    
    // 计算距离分数
    calculateDistanceScore: function(restaurant, user) {
        if (!AppState.currentLocation) return 0.5;
        
        // 计算餐厅到用户的距离（简化计算）
        const distance = this.calculateDistance(
            AppState.currentLocation.latitude,
            AppState.currentLocation.longitude,
            restaurant.coordinates[1],
            restaurant.coordinates[0]
        );
        
        if (distance > RecommendationConfig.maxDistance) {
            return 0;
        }
        
        // 距离越近，分数越高
        const distanceScore = 1 - (distance / RecommendationConfig.maxDistance);
        
        return distanceScore;
    },
    
    // 计算猎人认证分数
    calculateHunterScore: function(restaurant) {
        if (restaurant.certifiedBy && restaurant.certifiedBy.length > 0) {
            // 被认证的餐厅获得额外加分
            return 0.8 + (restaurant.certifiedBy.length * 0.1);
        }
        return 0.3;
    },
    
    // 计算流行度分数
    calculatePopularityScore: function(restaurant) {
        // 基于评价数量和收藏数量计算流行度
        const reviewScore = Math.min(restaurant.reviewCount / 100, 1);
        const baseScore = 0.3;
        
        return baseScore + (reviewScore * 0.7);
    },
    
    // 计算上下文分数
    calculateContextScore: function(restaurant, user) {
        let score = 0;
        
        // 时间上下文
        const currentHour = new Date().getHours();
        const isOpen = this.isRestaurantOpen(restaurant, currentHour);
        if (isOpen) score += 0.3;
        
        // 季节性上下文
        const currentMonth = new Date().getMonth();
        const seasonalScore = this.calculateSeasonalScore(restaurant, currentMonth);
        score += seasonalScore;
        
        // 访问模式上下文
        if (user && user.preferences && user.preferences.visitPatterns) {
            const patternScore = this.calculatePatternScore(restaurant, user.preferences.visitPatterns);
            score += patternScore;
        }
        
        return Math.min(score, 1);
    },
    
    // 计算季节性分数
    calculateSeasonalScore: function(restaurant, currentMonth) {
        // 根据当前季节调整推荐
        const seasonalCuisines = {
            0: ['川菜', '湘菜'], // 冬季：辛辣暖身
            1: ['川菜', '湘菜'],
            2: ['粤菜', '江浙菜'], // 春季：清淡
            3: ['粤菜', '江浙菜'],
            4: ['粤菜', '江浙菜'],
            5: ['凉菜', '粤菜'], // 夏季：清淡凉爽
            6: ['凉菜', '粤菜'],
            7: ['凉菜', '粤菜'],
            8: ['江浙菜', '粤菜'], // 秋季：温润
            9: ['江浙菜', '粤菜'],
            10: ['川菜', '湘菜'],
            11: ['川菜', '湘菜']
        };
        
        const preferredCuisines = seasonalCuisines[currentMonth] || [];
        return preferredCuisines.includes(restaurant.cuisine) ? 0.4 : 0.2;
    },
    
    // 计算访问模式分数
    calculatePatternScore: function(restaurant, patterns) {
        const currentHour = new Date().getHours();
        const currentDay = new Date().getDay();
        
        let score = 0;
        
        // 时间段匹配
        let timeOfDay;
        if (currentHour < 11) timeOfDay = 'morning';
        else if (currentHour < 15) timeOfDay = 'lunch';
        else if (currentHour < 18) timeOfDay = 'afternoon';
        else timeOfDay = 'dinner';
        
        if (patterns.timeOfDay && patterns.timeOfDay[timeOfDay]) {
            score += 0.2;
        }
        
        // 星期匹配
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const currentDayName = days[currentDay];
        
        if (patterns.dayOfWeek && patterns.dayOfWeek[currentDayName]) {
            score += 0.2;
        }
        
        return score;
    },
    
    // 应用多样性算法
    applyDiversityAlgorithm: function(recommendations) {
        const diverse = [];
        const usedCuisines = new Set();
        const usedPriceRanges = new Set();
        
        // 确保推荐结果在菜系和价格上有多样性
        for (const restaurant of recommendations) {
            const cuisine = restaurant.cuisine;
            const priceRange = this.parsePriceRange(restaurant.priceRange);
            
            if (!usedCuisines.has(cuisine) || !usedPriceRanges.has(priceRange)) {
                diverse.push(restaurant);
                usedCuisines.add(cuisine);
                usedPriceRanges.add(priceRange);
            }
        }
        
        // 如果多样性不足，添加一些高评分的餐厅
        if (diverse.length < 6) {
            const remaining = recommendations.filter(r => !diverse.includes(r));
            diverse.push(...remaining.slice(0, 6 - diverse.length));
        }
        
        return diverse.slice(0, 6);
    },
    
    // 辅助函数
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
    
    parsePriceRange: function(priceRange) {
        if (priceRange.includes('20') || priceRange.includes('15')) return 'low';
        if (priceRange.includes('60') || priceRange.includes('80')) return 'medium';
        if (priceRange.includes('120') || priceRange.includes('150')) return 'high';
        return 'medium';
    },
    
    isRestaurantOpen: function(restaurant, currentHour) {
        // 简化处理：假设餐厅在合理时间段内开放
        const openHours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
        return openHours.includes(currentHour);
    }
};

// 推荐系统API
const RecommendationAPI = {
    // 获取个性化推荐
    getPersonalizedRecommendations: function(userId, options = {}) {
        console.log(`🎯 获取用户 ${userId} 的个性化推荐`);
        
        return new Promise((resolve, reject) => {
            // 模拟API延迟
            setTimeout(() => {
                try {
                    const recommendations = RecommendationEngine.generateRecommendations(userId, options);
                    
                    // 添加推荐理由
                    const recommendationsWithReasons = recommendations.map(restaurant => ({
                        ...restaurant,
                        recommendationReason: this.generateRecommendationReason(restaurant, userId)
                    }));
                    
                    resolve(recommendationsWithReasons);
                } catch (error) {
                    reject(error);
                }
            }, 1000);
        });
    },
    
    // 生成推荐理由
    generateRecommendationReason: function(restaurant, userId) {
        const user = MockData.users.find(u => u.id === userId);
        const reasons = [];
        
        // 基于用户偏好
        if (user && user.preferences) {
            if (user.preferences.cuisines && user.preferences.cuisines.includes(restaurant.cuisine)) {
                reasons.push(`您喜欢的${restaurant.cuisine}菜系`);
            }
            
            if (user.preferences.priceRange) {
                const restaurantPriceLevel = RecommendationEngine.parsePriceRange(restaurant.priceRange);
                if (user.preferences.priceRange === restaurantPriceLevel) {
                    reasons.push('符合您的价格偏好');
                }
            }
        }
        
        // 基于餐厅特色
        if (restaurant.certifiedBy && restaurant.certifiedBy.length > 0) {
            reasons.push('获得风味猎人认证');
        }
        
        if (restaurant.rating >= 4.5) {
            reasons.push('评分很高');
        }
        
        if (restaurant.reviewCount >= 100) {
            reasons.push('深受欢迎');
        }
        
        // 基于距离
        if (AppState.currentLocation) {
            const distance = RecommendationEngine.calculateDistance(
                AppState.currentLocation.latitude,
                AppState.currentLocation.longitude,
                restaurant.coordinates[1],
                restaurant.coordinates[0]
            );
            
            if (distance < 5) {
                reasons.push('距离很近');
            }
        }
        
        // 基于文化故事
        if (restaurant.culturalStory && restaurant.culturalStory.length > 20) {
            reasons.push('有有趣的文化故事');
        }
        
        return reasons.slice(0, 2); // 返回前2个理由
    },
    
    // 获取热门推荐
    getPopularRecommendations: function(limit = 6) {
        console.log(`🔥 获取热门推荐`);
        
        return new Promise((resolve) => {
            setTimeout(() => {
                const popularRestaurants = MockData.restaurants
                    .sort((a, b) => {
                        // 综合考虑评分和评价数量
                        const scoreA = (a.rating * a.reviewCount) / (a.reviewCount + 10);
                        const scoreB = (b.rating * b.reviewCount) / (b.reviewCount + 10);
                        return scoreB - scoreA;
                    })
                    .slice(0, limit)
                    .map(restaurant => ({
                        ...restaurant,
                        recommendationReason: ['人气很高', '广受好评']
                    }));
                
                resolve(popularRestaurants);
            }, 800);
        });
    },
    
    // 获取附近推荐
    getNearbyRecommendations: function(latitude, longitude, radius = 10, limit = 6) {
        console.log(`📍 获取附近推荐 (${latitude}, ${longitude})`);
        
        return new Promise((resolve) => {
            setTimeout(() => {
                const nearbyRestaurants = MockData.restaurants
                    .map(restaurant => {
                        const distance = RecommendationEngine.calculateDistance(
                            latitude, longitude,
                            restaurant.coordinates[1], restaurant.coordinates[0]
                        );
                        
                        return {
                            ...restaurant,
                            distance: distance,
                            distanceFormatted: this.formatDistance(distance)
                        };
                    })
                    .filter(restaurant => restaurant.distance <= radius)
                    .sort((a, b) => a.distance - b.distance)
                    .slice(0, limit)
                    .map(restaurant => ({
                        ...restaurant,
                        recommendationReason: [`距离 ${restaurant.distanceFormatted}`]
                    }));
                
                resolve(nearbyRestaurants);
            }, 600);
        });
    },
    
    // 获取分类推荐
    getCategorizedRecommendations: function(category, limit = 6) {
        console.log(`🏷️ 获取 ${category} 分类推荐`);
        
        return new Promise((resolve) => {
            setTimeout(() => {
                const categorizedRestaurants = MockData.restaurants
                    .filter(restaurant => restaurant.cuisine === category)
                    .sort((a, b) => b.rating - a.rating)
                    .slice(0, limit)
                    .map(restaurant => ({
                        ...restaurant,
                        recommendationReason: [`${category}菜系精选`]
                    }));
                
                resolve(categorizedRestaurants);
            }, 500);
        });
    },
    
    // 获取猎人认证推荐
    getHunterCertifiedRecommendations: function(limit = 6) {
        console.log(`🏆 获取猎人认证推荐`);
        
        return new Promise((resolve) => {
            setTimeout(() => {
                const certifiedRestaurants = MockData.restaurants
                    .filter(restaurant => restaurant.certifiedBy && restaurant.certifiedBy.length > 0)
                    .sort((a, b) => {
                        // 优先显示被更多猎人认证的餐厅
                        return b.certifiedBy.length - a.certifiedBy.length;
                    })
                    .slice(0, limit)
                    .map(restaurant => ({
                        ...restaurant,
                        recommendationReason: ['风味猎人认证', '地道正宗']
                    }));
                
                resolve(certifiedRestaurants);
            }, 700);
        });
    },
    
    // 格式化距离
    formatDistance: function(distance) {
        if (distance < 1) {
            return Math.round(distance * 1000) + 'm';
        }
        return distance.toFixed(1) + 'km';
    }
};

// 推荐系统UI组件
const RecommendationUI = {
    // 渲染推荐卡片
    renderRecommendationCard: function(restaurant, showReason = true) {
        const distance = AppState.currentLocation ? 
            RecommendationEngine.calculateDistance(
                AppState.currentLocation.latitude,
                AppState.currentLocation.longitude,
                restaurant.coordinates[1],
                restaurant.coordinates[0]
            ) : null;
        
        return `
            <div class="recommendation-card fade-in" onclick="showRestaurantDetail(${restaurant.id})">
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
                    
                    ${showReason && restaurant.recommendationReason ? `
                        <div class="mb-3">
                            <div class="flex flex-wrap gap-2">
                                ${restaurant.recommendationReason.map(reason => 
                                    `<span class="badge badge-outline badge-sm"><i class="fas fa-lightbulb mr-1"></i>${reason}</span>`
                                ).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center text-sm text-gray-500">
                            <i class="fas fa-map-marker-alt mr-1"></i>
                            <span>${restaurant.location}</span>
                        </div>
                        ${distance ? `
                            <div class="text-sm text-gray-500">
                                <i class="fas fa-walking mr-1"></i>
                                ${RecommendationAPI.formatDistance(distance)}
                            </div>
                        ` : ''}
                    </div>
                    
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
    
    // 渲染推荐部分
    renderRecommendationSection: function(title, restaurants, emptyMessage = '暂无推荐') {
        if (!restaurants || restaurants.length === 0) {
            return `
                <div class="text-center py-12">
                    <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
                    <h4 class="text-xl font-semibold text-gray-600 mb-2">${emptyMessage}</h4>
                    <p class="text-gray-500">试试调整您的偏好设置</p>
                </div>
            `;
        }
        
        return `
            <div class="mb-8">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-2xl font-bold text-gray-800">${title}</h3>
                    <button class="btn btn-ghost btn-sm" onclick="viewAllRecommendations()">
                        查看全部 <i class="fas fa-arrow-right ml-1"></i>
                    </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${restaurants.map(restaurant => this.renderRecommendationCard(restaurant)).join('')}
                </div>
            </div>
        `;
    },
    
    // 渲染个性化推荐页面
    renderPersonalizedRecommendations: function(userId) {
        const container = document.createElement('div');
        container.className = 'container mx-auto px-4 py-8';
        
        container.innerHTML = `
            <div class="text-center mb-12">
                <h2 class="text-4xl font-bold text-gray-800 mb-4">🎯 为您推荐</h2>
                <p class="text-gray-600 max-w-2xl mx-auto">
                    基于您的偏好和历史行为，为您精选最值得一试的地道美食
                </p>
            </div>
            
            <div id="recommendations-content">
                <div class="text-center py-12">
                    <div class="loading-spinner mx-auto mb-4"></div>
                    <p class="text-gray-600">正在为您生成个性化推荐...</p>
                </div>
            </div>
        `;
        
        // 加载推荐数据
        this.loadPersonalizedRecommendations(userId, container);
        
        return container;
    },
    
    // 加载个性化推荐数据
    loadPersonalizedRecommendations: function(userId, container) {
        const contentDiv = container.querySelector('#recommendations-content');
        
        Promise.all([
            RecommendationAPI.getPersonalizedRecommendations(userId),
            RecommendationAPI.getPopularRecommendations(3),
            RecommendationAPI.getHunterCertifiedRecommendations(3)
        ]).then(([personalized, popular, certified]) => {
            contentDiv.innerHTML = `
                ${this.renderRecommendationSection('🎯 个性化推荐', personalized)}
                ${this.renderRecommendationSection('🔥 热门推荐', popular)}
                ${this.renderRecommendationSection('🏆 猎人认证', certified)}
            `;
        }).catch(error => {
            console.error('加载推荐失败:', error);
            contentDiv.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-exclamation-triangle text-6xl text-red-300 mb-4"></i>
                    <h4 class="text-xl font-semibold text-red-600 mb-2">加载推荐失败</h4>
                    <p class="text-red-500">请稍后重试</p>
                </div>
            `;
        });
    }
};

// 全局推荐系统初始化
function initializeRecommendationSystem() {
    console.log('🎯 初始化推荐系统');
    
    // 设置推荐系统事件监听器
    setupRecommendationEventListeners();
    
    // 如果有登录用户，学习其偏好
    if (AppState.currentUser) {
        learnUserPreferences(AppState.currentUser.id);
    }
}

// 设置推荐系统事件监听器
function setupRecommendationEventListeners() {
    // 推荐相关的事件监听器
    document.addEventListener('click', function(event) {
        // 处理推荐相关的点击事件
        if (event.target.closest('.recommendation-card')) {
            const card = event.target.closest('.recommendation-card');
            const restaurantId = card.getAttribute('onclick').match(/\d+/)[0];
            
            // 记录用户点击行为用于学习
            if (AppState.currentUser) {
                recordUserClick(AppState.currentUser.id, parseInt(restaurantId), 'recommendation');
            }
        }
    });
}

// 学习用户偏好
function learnUserPreferences(userId) {
    console.log(`🧠 学习用户 ${userId} 的偏好`);
    
    // 获取用户行为数据
    const userBehavior = getUserBehaviorData(userId);
    
    // 使用机器学习算法学习用户偏好
    UserPreferenceLearning.learnFromUserBehavior(userId, userBehavior);
}

// 获取用户行为数据
function getUserBehaviorData(userId) {
    // 这里应该从本地存储或API获取用户行为数据
    // 现在使用模拟数据
    return {
        userId: userId,
        visitHistory: [
            { restaurantId: 1, timestamp: '2024-01-15T12:30:00Z' },
            { restaurantId: 2, timestamp: '2024-01-16T19:15:00Z' },
            { restaurantId: 5, timestamp: '2024-01-17T13:45:00Z' }
        ],
        reviewHistory: [
            { restaurantId: 1, rating: 5, timestamp: '2024-01-15T13:00:00Z' },
            { restaurantId: 2, rating: 4, timestamp: '2024-01-16T20:00:00Z' }
        ],
        favoriteRestaurants: [1, 5],
        searchHistory: ['川菜', '粤菜', '小笼包'],
        clickHistory: [
            { restaurantId: 1, timestamp: '2024-01-14T10:30:00Z' },
            { restaurantId: 3, timestamp: '2024-01-14T11:15:00Z' }
        ]
    };
}

// 记录用户行为
function recordUserAction(userId, action, data) {
    const timestamp = new Date().toISOString();
    const actionData = {
        userId: userId,
        action: action,
        data: data,
        timestamp: timestamp
    };
    
    // 保存到本地存储
    const key = `user_actions_${userId}`;
    let actions = JSON.parse(localStorage.getItem(key) || '[]');
    actions.push(actionData);
    
    // 限制存储数量
    if (actions.length > 100) {
        actions = actions.slice(-100);
    }
    
    localStorage.setItem(key, JSON.stringify(actions));
    
    console.log(`📝 记录用户行为: ${action}`, data);
}

// 记录用户点击
function recordUserClick(userId, restaurantId, source) {
    recordUserAction(userId, 'click', {
        restaurantId: restaurantId,
        source: source
    });
}

// 记录用户收藏
function recordUserFavorite(userId, restaurantId, action) {
    recordUserAction(userId, 'favorite', {
        restaurantId: restaurantId,
        action: action // 'add' or 'remove'
    });
}

// 记录用户评价
function recordUserReview(userId, restaurantId, rating, comment) {
    recordUserAction(userId, 'review', {
        restaurantId: restaurantId,
        rating: rating,
        comment: comment
    });
}

// 生成新的推荐
function generateRecommendations() {
    console.log('🎯 生成推荐');
    
    if (AppState.currentUser) {
        // 为登录用户生成个性化推荐
        RecommendationAPI.getPersonalizedRecommendations(AppState.currentUser.id)
            .then(recommendations => {
                AppState.recommendations = recommendations;
                renderRecommendations();
            })
            .catch(error => {
                console.error('生成个性化推荐失败:', error);
                // 回退到通用推荐
                generateGenericRecommendations();
            });
    } else {
        // 为未登录用户生成通用推荐
        generateGenericRecommendations();
    }
}

// 生成通用推荐
function generateGenericRecommendations() {
    console.log('🎯 生成通用推荐');
    
    Promise.all([
        RecommendationAPI.getPopularRecommendations(6),
        RecommendationAPI.getHunterCertifiedRecommendations(3)
    ]).then(([popular, certified]) => {
        // 合并推荐结果，确保多样性
        const allRecommendations = [...popular];
        
        // 添加一些认证餐厅
        certified.forEach(certifiedRestaurant => {
            if (!allRecommendations.find(r => r.id === certifiedRestaurant.id)) {
                allRecommendations.push(certifiedRestaurant);
            }
        });
        
        // 限制数量
        AppState.recommendations = allRecommendations.slice(0, 6);
        renderRecommendations();
    }).catch(error => {
        console.error('生成通用推荐失败:', error);
        // 使用静态推荐
        AppState.recommendations = MockData.restaurants.filter(r => r.isRecommended).slice(0, 6);
        renderRecommendations();
    });
}

// 查看所有推荐
function viewAllRecommendations() {
    console.log('📋 查看所有推荐');
    
    if (AppState.currentUser) {
        // 显示个性化推荐页面
        const content = RecommendationUI.renderPersonalizedRecommendations(AppState.currentUser.id);
        document.querySelector('main').innerHTML = '';
        document.querySelector('main').appendChild(content);
    } else {
        showToast('请先登录查看个性化推荐', 'warning');
        showAuthModal('login');
    }
}

// 导出函数供其他模块使用
window.RecommendationAPI = RecommendationAPI;
window.RecommendationUI = RecommendationUI;
window.UserPreferenceLearning = UserPreferenceLearning;
window.RecommendationEngine = RecommendationEngine;
window.generateRecommendations = generateRecommendations;
window.recordUserAction = recordUserAction;
window.recordUserClick = recordUserClick;
window.recordUserFavorite = recordUserFavorite;
window.recordUserReview = recordUserReview;
window.viewAllRecommendations = viewAllRecommendations;