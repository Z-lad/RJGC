// 风味寻踪 - 评价和评分系统
// Taste Trekker - Review and Rating System

// 评价系统配置
const ReviewConfig = {
    ratingCategories: [
        { key: 'taste', name: '口味', icon: 'fa-utensils', weight: 0.3 },
        { key: 'service', name: '服务', icon: 'fa-concierge-bell', weight: 0.25 },
        { key: 'environment', name: '环境', icon: 'fa-building', weight: 0.2 },
        { key: 'value', name: '性价比', icon: 'fa-coins', weight: 0.15 },
        { key: 'authenticity', name: '地道程度', icon: 'fa-certificate', weight: 0.1 }
    ],
    
    minCommentLength: 10,
    maxCommentLength: 500,
    
    reviewTags: [
        '口味正宗', '服务周到', '环境优雅', '性价比高', '值得推荐',
        '菜品丰富', '分量足', '上菜快', '停车方便', '适合聚餐',
        '情侣约会', '商务宴请', '家庭聚餐', '朋友聚会', '夜宵好去处',
        '地道风味', '创新菜品', '食材新鲜', '摆盘精美', '氛围很好'
    ],
    
    moderationKeywords: [
        '垃圾', '难吃', '恶心', '屎', '垃圾', '骗子', '黑店'
    ],
    
    rewardPoints: {
        submitReview: 10,
        addPhoto: 5,
        helpfulVote: 2,
        firstReview: 20
    }
};

// 评价管理器
const ReviewManager = {
    // 提交评价
    submitReview: function(reviewData) {
        console.log('📝 提交评价:', reviewData);
        
        // 验证评价数据
        const validation = this.validateReview(reviewData);
        if (!validation.isValid) {
            return Promise.reject(new Error(validation.message));
        }
        
        // 内容审核
        const moderation = this.moderateContent(reviewData);
        if (!moderation.isApproved) {
            return Promise.reject(new Error(moderation.message));
        }
        
        // 计算综合评分
        const overallRating = this.calculateOverallRating(reviewData.ratings);
        
        // 创建评价对象
        const review = {
            id: Date.now(),
            userId: reviewData.userId,
            restaurantId: reviewData.restaurantId,
            rating: overallRating,
            ratings: reviewData.ratings,
            comment: reviewData.comment,
            tags: reviewData.tags || [],
            photos: reviewData.photos || [],
            timestamp: new Date().toISOString(),
            helpfulVotes: 0,
            unhelpfulVotes: 0,
            isVerified: this.isVerifiedPurchase(reviewData.userId, reviewData.restaurantId),
            status: 'published'
        };
        
        // 保存评价
        return this.saveReview(review).then(savedReview => {
            // 更新餐厅评分
            this.updateRestaurantRating(reviewData.restaurantId);
            
            // 奖励用户积分
            this.rewardUserForReview(reviewData.userId, savedReview);
            
            // 记录用户行为
            recordUserReview(reviewData.userId, reviewData.restaurantId, overallRating, reviewData.comment);
            
            console.log('✅ 评价提交成功:', savedReview);
            return savedReview;
        });
    },
    
    // 验证评价数据
    validateReview: function(reviewData) {
        // 检查用户是否已登录
        if (!reviewData.userId) {
            return { isValid: false, message: '请先登录后再评价' };
        }
        
        // 检查餐厅ID
        if (!reviewData.restaurantId) {
            return { isValid: false, message: '餐厅信息无效' };
        }
        
        // 检查评分
        if (!reviewData.ratings || typeof reviewData.ratings !== 'object') {
            return { isValid: false, message: '请为餐厅评分' };
        }
        
        // 检查各项评分
        for (const category of ReviewConfig.ratingCategories) {
            const rating = reviewData.ratings[category.key];
            if (rating === undefined || rating === null || rating < 1 || rating > 5) {
                return { isValid: false, message: `请为${category.name}评分` };
            }
        }
        
        // 检查评论长度
        if (!reviewData.comment || reviewData.comment.trim().length < ReviewConfig.minCommentLength) {
            return { isValid: false, message: `评价内容至少需要${ReviewConfig.minCommentLength}个字` };
        }
        
        if (reviewData.comment.length > ReviewConfig.maxCommentLength) {
            return { isValid: false, message: `评价内容不能超过${ReviewConfig.maxCommentLength}个字` };
        }
        
        // 检查是否重复评价
        const existingReview = this.getUserReviewForRestaurant(reviewData.userId, reviewData.restaurantId);
        if (existingReview) {
            return { isValid: false, message: '您已经评价过这家餐厅了' };
        }
        
        return { isValid: true };
    },
    
    // 内容审核
    moderateContent: function(reviewData) {
        const comment = reviewData.comment.toLowerCase();
        
        // 检查敏感词汇
        for (const keyword of ReviewConfig.moderationKeywords) {
            if (comment.includes(keyword)) {
                return { isApproved: false, message: '评价内容包含不当词汇，请修改后重新提交' };
            }
        }
        
        // 检查垃圾内容
        if (this.isSpamContent(reviewData)) {
            return { isApproved: false, message: '评价内容疑似垃圾信息，请提供真实的用餐体验' };
        }
        
        return { isApproved: true };
    },
    
    // 检查是否为垃圾内容
    isSpamContent: function(reviewData) {
        const comment = reviewData.comment;
        
        // 检查重复字符
        const repeatedChars = /(.)\1{5,}/g;
        if (repeatedChars.test(comment)) {
            return true;
        }
        
        // 检查无意义内容
        if (comment.length < 20 && !/[，。！？；：""''（）]/.test(comment)) {
            return true;
        }
        
        // 检查广告内容
        const adKeywords = ['微信', 'QQ', '电话', '联系方式', '优惠', '打折', '免费'];
        const adCount = adKeywords.filter(keyword => comment.includes(keyword)).length;
        if (adCount >= 2) {
            return true;
        }
        
        return false;
    },
    
    // 计算综合评分
    calculateOverallRating: function(ratings) {
        let totalScore = 0;
        let totalWeight = 0;
        
        for (const category of ReviewConfig.ratingCategories) {
            const rating = ratings[category.key];
            if (rating !== undefined && rating !== null) {
                totalScore += rating * category.weight;
                totalWeight += category.weight;
            }
        }
        
        return totalWeight > 0 ? Math.round(totalScore / totalWeight * 10) / 10 : 0;
    },
    
    // 检查是否为已验证的消费
    isVerifiedPurchase: function(userId, restaurantId) {
        // 检查用户是否有这家餐厅的订单记录
        const userOrders = MockData.orders.filter(order => 
            order.userId === userId && order.restaurantId === restaurantId
        );
        
        return userOrders.length > 0;
    },
    
    // 保存评价
    saveReview: function(review) {
        return new Promise((resolve) => {
            // 添加到模拟数据
            MockData.reviews.unshift(review);
            
            // 保存到本地存储
            const key = `review_${review.id}`;
            localStorage.setItem(key, JSON.stringify(review));
            
            // 更新用户的评价列表
            this.updateUserReviews(review.userId, review);
            
            resolve(review);
        });
    },
    
    // 更新用户评价列表
    updateUserReviews: function(userId, review) {
        const key = `user_reviews_${userId}`;
        let userReviews = JSON.parse(localStorage.getItem(key) || '[]');
        userReviews.unshift(review);
        
        // 限制存储数量
        if (userReviews.length > 100) {
            userReviews = userReviews.slice(0, 100);
        }
        
        localStorage.setItem(key, JSON.stringify(userReviews));
    },
    
    // 获取用户对餐厅的评价
    getUserReviewForRestaurant: function(userId, restaurantId) {
        return MockData.reviews.find(review => 
            review.userId === userId && review.restaurantId === restaurantId
        );
    },
    
    // 更新餐厅评分
    updateRestaurantRating: function(restaurantId) {
        const restaurant = MockData.restaurants.find(r => r.id === restaurantId);
        if (!restaurant) return;
        
        const reviews = MockData.reviews.filter(r => 
            r.restaurantId === restaurantId && r.status === 'published'
        );
        
        if (reviews.length === 0) return;
        
        // 计算新的平均评分
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = Math.round(totalRating / reviews.length * 10) / 10;
        
        // 更新餐厅数据
        restaurant.rating = averageRating;
        restaurant.reviewCount = reviews.length;
        
        console.log(`📊 更新餐厅 ${restaurant.name} 评分: ${averageRating} (${reviews.length} 条评价)`);
    },
    
    // 奖励用户积分
    rewardUserForReview: function(userId, review) {
        const user = MockData.users.find(u => u.id === userId);
        if (!user) return;
        
        let points = ReviewConfig.rewardPoints.submitReview;
        
        // 首次评价奖励
        const userReviews = MockData.reviews.filter(r => r.userId === userId);
        if (userReviews.length === 1) {
            points += ReviewConfig.rewardPoints.firstReview;
        }
        
        // 添加照片奖励
        if (review.photos && review.photos.length > 0) {
            points += ReviewConfig.rewardPoints.addPhoto;
        }
        
        // 更新用户积分
        user.points = (user.points || 0) + points;
        
        console.log(`🎁 用户 ${user.username} 获得 ${points} 积分奖励`);
        
        // 显示奖励通知
        showToast(`评价成功！获得 ${points} 积分奖励`, 'success');
    },
    
    // 获取餐厅评价
    getRestaurantReviews: function(restaurantId, options = {}) {
        const { page = 1, limit = 10, sortBy = 'timestamp', order = 'desc' } = options;
        
        let reviews = MockData.reviews.filter(review => 
            review.restaurantId === restaurantId && review.status === 'published'
        );
        
        // 排序
        reviews.sort((a, b) => {
            let aValue, bValue;
            
            switch (sortBy) {
                case 'rating':
                    aValue = a.rating;
                    bValue = b.rating;
                    break;
                case 'helpful':
                    aValue = a.helpfulVotes;
                    bValue = b.helpfulVotes;
                    break;
                default: // timestamp
                    aValue = new Date(a.timestamp).getTime();
                    bValue = new Date(b.timestamp).getTime();
            }
            
            return order === 'desc' ? bValue - aValue : aValue - bValue;
        });
        
        // 分页
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedReviews = reviews.slice(start, end);
        
        return {
            reviews: paginatedReviews,
            total: reviews.length,
            page,
            totalPages: Math.ceil(reviews.length / limit)
        };
    },
    
    // 投票评价有用性
    voteReviewHelpful: function(reviewId, userId, isHelpful) {
        const review = MockData.reviews.find(r => r.id === reviewId);
        if (!review) return;
        
        // 检查用户是否已经投过票
        const voteKey = `review_vote_${reviewId}_${userId}`;
        const existingVote = localStorage.getItem(voteKey);
        
        if (existingVote) {
            showToast('您已经评价过这条评价了', 'warning');
            return;
        }
        
        // 更新投票数
        if (isHelpful) {
            review.helpfulVotes++;
        } else {
            review.unhelpfulVotes++;
        }
        
        // 记录用户投票
        localStorage.setItem(voteKey, isHelpful ? 'helpful' : 'unhelpful');
        
        // 奖励用户
        if (isHelpful) {
            const user = MockData.users.find(u => u.id === userId);
            if (user) {
                user.points = (user.points || 0) + ReviewConfig.rewardPoints.helpfulVote;
                showToast(`投票成功！获得 ${ReviewConfig.rewardPoints.helpfulVote} 积分`, 'success');
            }
        }
        
        console.log(`👍 评价 ${reviewId} 获得 ${isHelpful ? '有用' : '无用'} 投票`);
    },
    
    // 获取评价统计
    getReviewStatistics: function(restaurantId) {
        const reviews = MockData.reviews.filter(review => 
            review.restaurantId === restaurantId && review.status === 'published'
        );
        
        if (reviews.length === 0) {
            return {
                total: 0,
                average: 0,
                distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
                categoryAverages: {}
            };
        }
        
        // 计算评分分布
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviews.forEach(review => {
            const roundedRating = Math.round(review.rating);
            distribution[roundedRating]++;
        });
        
        // 计算分类平均评分
        const categoryAverages = {};
        ReviewConfig.ratingCategories.forEach(category => {
            const categoryRatings = reviews
                .map(review => review.ratings[category.key])
                .filter(rating => rating !== undefined && rating !== null);
            
            if (categoryRatings.length > 0) {
                const average = categoryRatings.reduce((sum, rating) => sum + rating, 0) / categoryRatings.length;
                categoryAverages[category.key] = Math.round(average * 10) / 10;
            }
        });
        
        return {
            total: reviews.length,
            average: Math.round(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length * 10) / 10,
            distribution,
            categoryAverages
        };
    }
};

// 评价UI组件
const ReviewUI = {
    // 渲染评价表单
    renderReviewForm: function(restaurantId, userId) {
        const restaurant = MockData.restaurants.find(r => r.id === restaurantId);
        if (!restaurant) return '';
        
        // 检查用户是否已经评价过
        const existingReview = ReviewManager.getUserReviewForRestaurant(userId, restaurantId);
        if (existingReview) {
            return this.renderExistingReview(existingReview);
        }
        
        return `
            <div class="review-form bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-2xl font-bold text-gray-800 mb-6">评价 ${restaurant.name}</h3>
                
                <form id="review-form" onsubmit="submitReview(event, ${restaurantId})">
                    <!-- 分类评分 -->
                    <div class="mb-6">
                        <h4 class="text-lg font-semibold text-gray-700 mb-4">为餐厅评分</h4>
                        <div class="space-y-4">
                            ${ReviewConfig.ratingCategories.map(category => `
                                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div class="flex items-center">
                                        <i class="fas ${category.icon} text-orange-600 mr-3"></i>
                                        <span class="font-medium text-gray-700">${category.name}</span>
                                        <span class="text-sm text-gray-500 ml-2">(${Math.round(category.weight * 100)}%)</span>
                                    </div>
                                    <div class="rating rating-lg" data-category="${category.key}">
                                        ${[1, 2, 3, 4, 5].map(star => `
                                            <input type="radio" name="rating-${category.key}" value="${star}" class="mask mask-star-2 bg-orange-400" ${star === 3 ? 'checked' : ''}>
                                        `).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- 评价标签 -->
                    <div class="mb-6">
                        <h4 class="text-lg font-semibold text-gray-700 mb-4">选择标签</h4>
                        <div class="flex flex-wrap gap-2">
                            ${ReviewConfig.reviewTags.map(tag => `
                                <button type="button" class="btn btn-outline btn-sm" onclick="toggleReviewTag(this)">
                                    ${tag}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- 评价内容 -->
                    <div class="mb-6">
                        <h4 class="text-lg font-semibold text-gray-700 mb-4">详细评价</h4>
                        <textarea 
                            id="review-comment" 
                            class="textarea textarea-bordered w-full" 
                            rows="4" 
                            placeholder="分享您的用餐体验，帮助其他用户做出更好的选择..."
                            minlength="${ReviewConfig.minCommentLength}"
                            maxlength="${ReviewConfig.maxCommentLength}"
                            oninput="updateReviewCharCount(this)"
                        ></textarea>
                        <div class="text-sm text-gray-500 mt-2">
                            <span id="review-char-count">0</span> / ${ReviewConfig.maxCommentLength} 字
                        </div>
                    </div>
                    
                    <!-- 上传图片 -->
                    <div class="mb-6">
                        <h4 class="text-lg font-semibold text-gray-700 mb-4">上传照片</h4>
                        <div class="flex flex-wrap gap-4" id="review-photos">
                            <div class="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-orange-400" onclick="addReviewPhoto()">
                                <i class="fas fa-plus text-gray-400 text-2xl"></i>
                            </div>
                        </div>
                        <p class="text-sm text-gray-500 mt-2">最多可上传 6 张照片</p>
                    </div>
                    
                    <!-- 提交按钮 -->
                    <div class="flex justify-end space-x-4">
                        <button type="button" class="btn btn-ghost" onclick="closeReviewForm()">取消</button>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane mr-2"></i>
                            提交评价
                        </button>
                    </div>
                </form>
            </div>
        `;
    },
    
    // 渲染已存在的评价
    renderExistingReview: function(review) {
        return `
            <div class="bg-green-50 border border-green-200 rounded-lg p-6">
                <div class="flex items-center mb-4">
                    <i class="fas fa-check-circle text-green-600 text-2xl mr-3"></i>
                    <h3 class="text-xl font-bold text-green-800">您已经评价过这家餐厅了</h3>
                </div>
                <div class="bg-white rounded-lg p-4">
                    <div class="flex items-center justify-between mb-3">
                        <div class="rating rating-md">
                            ${generateStarRating(review.rating)}
                        </div>
                        <span class="text-gray-600">${review.timestamp}</span>
                    </div>
                    <p class="text-gray-700">${review.comment}</p>
                    ${review.tags && review.tags.length > 0 ? `
                        <div class="flex flex-wrap gap-2 mt-3">
                            ${review.tags.map(tag => `<span class="badge badge-primary">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    },
    
    // 渲染评价列表
    renderReviewList: function(reviews, options = {}) {
        if (!reviews || reviews.length === 0) {
            return `
                <div class="text-center py-12">
                    <i class="fas fa-comment-slash text-6xl text-gray-300 mb-4"></i>
                    <h4 class="text-xl font-semibold text-gray-600 mb-2">暂无评价</h4>
                    <p class="text-gray-500">成为第一个评价的人吧！</p>
                </div>
            `;
        }
        
        return `
            <div class="space-y-6">
                ${reviews.map(review => this.renderReviewItem(review, options)).join('')}
            </div>
        `;
    },
    
    // 渲染单个评价
    renderReviewItem: function(review, options = {}) {
        const user = MockData.users.find(u => u.id === review.userId);
        const showVoting = options.showVoting !== false;
        
        return `
            <div class="review-item bg-white rounded-lg shadow p-6">
                <div class="flex items-start justify-between mb-4">
                    <div class="flex items-center">
                        <img src="${user?.avatar || '/images/default-avatar.png'}" alt="${user?.username || '用户'}" class="w-12 h-12 rounded-full mr-4">
                        <div>
                            <div class="flex items-center mb-1">
                                <span class="font-bold text-gray-800">${user?.username || '匿名用户'}</span>
                                ${review.isVerified ? '<span class="badge badge-success badge-sm ml-2"><i class="fas fa-check mr-1"></i>已验证</span>' : ''}
                            </div>
                            <div class="text-sm text-gray-600">${review.timestamp}</div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="rating rating-md mb-2">
                            ${generateStarRating(review.rating)}
                        </div>
                        <div class="text-sm text-gray-600">综合评分</div>
                    </div>
                </div>
                
                <!-- 分类评分 -->
                <div class="mb-4">
                    <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
                        ${ReviewConfig.ratingCategories.map(category => {
                            const rating = review.ratings[category.key];
                            return `
                                <div class="text-center">
                                    <div class="text-sm text-gray-600 mb-1">${category.name}</div>
                                    <div class="rating rating-sm">
                                        ${generateStarRating(rating || 0)}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <!-- 评价内容 -->
                <div class="mb-4">
                    <p class="text-gray-700 leading-relaxed">${review.comment}</p>
                </div>
                
                <!-- 标签 -->
                ${review.tags && review.tags.length > 0 ? `
                    <div class="mb-4">
                        <div class="flex flex-wrap gap-2">
                            ${review.tags.map(tag => `<span class="badge badge-outline">${tag}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- 照片 -->
                ${review.photos && review.photos.length > 0 ? `
                    <div class="mb-4">
                        <div class="flex flex-wrap gap-2">
                            ${review.photos.map(photo => `
                                <img src="${photo}" alt="评价图片" class="w-20 h-20 object-cover rounded cursor-pointer" onclick="showReviewPhoto('${photo}')">
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- 投票 -->
                ${showVoting ? `
                    <div class="flex items-center justify-between pt-4 border-t">
                        <div class="flex items-center space-x-4">
                            <button class="btn btn-ghost btn-sm" onclick="voteReviewHelpful(${review.id}, true)">
                                <i class="fas fa-thumbs-up mr-2"></i>
                                有用 (${review.helpfulVotes})
                            </button>
                            <button class="btn btn-ghost btn-sm" onclick="voteReviewHelpful(${review.id}, false)">
                                <i class="fas fa-thumbs-down mr-2"></i>
                                无用 (${review.unhelpfulVotes})
                            </button>
                        </div>
                        <div class="text-sm text-gray-500">
                            ${review.helpfulVotes + review.unhelpfulVotes} 人评价
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    },
    
    // 渲染评价统计
    renderReviewStatistics: function(statistics) {
        if (!statistics || statistics.total === 0) {
            return `
                <div class="bg-gray-50 rounded-lg p-6 text-center">
                    <i class="fas fa-chart-bar text-4xl text-gray-400 mb-4"></i>
                    <h4 class="text-lg font-semibold text-gray-600 mb-2">暂无评价数据</h4>
                    <p class="text-gray-500">成为第一个评价的人吧！</p>
                </div>
            `;
        }
        
        return `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-bold text-gray-800 mb-6">评价统计</h3>
                
                <!-- 总体评分 -->
                <div class="flex items-center mb-6">
                    <div class="text-center mr-8">
                        <div class="text-4xl font-bold text-orange-600">${statistics.average}</div>
                        <div class="rating rating-md justify-center">
                            ${generateStarRating(statistics.average)}
                        </div>
                        <div class="text-sm text-gray-600">${statistics.total} 条评价</div>
                    </div>
                    
                    <!-- 评分分布 -->
                    <div class="flex-1">
                        ${[5, 4, 3, 2, 1].map(rating => {
                            const count = statistics.distribution[rating] || 0;
                            const percentage = statistics.total > 0 ? (count / statistics.total * 100) : 0;
                            return `
                                <div class="flex items-center mb-2">
                                    <div class="w-12 text-sm text-gray-600">${rating}星</div>
                                    <div class="flex-1 mx-3">
                                        <div class="bg-gray-200 rounded-full h-2">
                                            <div class="bg-orange-400 h-2 rounded-full" style="width: ${percentage}%"></div>
                                        </div>
                                    </div>
                                    <div class="w-12 text-sm text-gray-600 text-right">${count}</div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <!-- 分类评分 -->
                ${Object.keys(statistics.categoryAverages).length > 0 ? `
                    <div class="border-t pt-6">
                        <h4 class="text-lg font-semibold text-gray-700 mb-4">分类评分</h4>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            ${Object.entries(statistics.categoryAverages).map(([key, average]) => {
                                const category = ReviewConfig.ratingCategories.find(c => c.key === key);
                                return `
                                    <div class="text-center p-4 bg-gray-50 rounded-lg">
                                        <div class="text-2xl font-bold text-orange-600 mb-2">${average}</div>
                                        <div class="rating rating-sm justify-center mb-2">
                                            ${generateStarRating(average)}
                                        </div>
                                        <div class="text-sm text-gray-600">
                                            <i class="fas ${category.icon} mr-1"></i>
                                            ${category.name}
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }
};

// 评价相关函数
function showReviewForm(restaurantId) {
    if (!AppState.currentUser) {
        showToast('请先登录后再评价', 'warning');
        showAuthModal('login');
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = ReviewUI.renderReviewForm(restaurantId, AppState.currentUser.id);
    
    document.body.appendChild(modal);
    
    // 添加关闭事件
    modal.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeReviewForm();
        }
    });
}

function closeReviewForm() {
    const modal = document.querySelector('.fixed.inset-0.bg-black');
    if (modal) {
        modal.remove();
    }
}

function submitReview(event, restaurantId) {
    event.preventDefault();
    
    if (!AppState.currentUser) {
        showToast('请先登录后再评价', 'warning');
        return;
    }
    
    // 收集表单数据
    const ratings = {};
    ReviewConfig.ratingCategories.forEach(category => {
        const ratingInput = document.querySelector(`input[name="rating-${category.key}"]:checked`);
        ratings[category.key] = ratingInput ? parseInt(ratingInput.value) : 3;
    });
    
    const comment = document.getElementById('review-comment').value;
    const tags = Array.from(document.querySelectorAll('.review-form .btn.btn-active'))
        .map(btn => btn.textContent.trim());
    
    const reviewData = {
        userId: AppState.currentUser.id,
        restaurantId: restaurantId,
        ratings: ratings,
        comment: comment,
        tags: tags,
        photos: [] // TODO: 实现照片上传
    };
    
    console.log('📝 提交评价数据:', reviewData);
    
    // 提交评价
    ReviewManager.submitReview(reviewData)
        .then(review => {
            showToast('评价提交成功！感谢您的反馈', 'success');
            closeReviewForm();
            
            // 刷新餐厅详情页面
            if (typeof refreshRestaurantDetail === 'function') {
                refreshRestaurantDetail(restaurantId);
            }
        })
        .catch(error => {
            showToast(error.message, 'error');
        });
}

function toggleReviewTag(button) {
    button.classList.toggle('btn-active');
    button.classList.toggle('btn-primary');
}

function updateReviewCharCount(textarea) {
    const count = textarea.value.length;
    document.getElementById('review-char-count').textContent = count;
    
    // 显示字符数警告
    if (count < ReviewConfig.minCommentLength) {
        document.getElementById('review-char-count').className = 'text-red-500';
    } else if (count > ReviewConfig.maxCommentLength * 0.9) {
        document.getElementById('review-char-count').className = 'text-orange-500';
    } else {
        document.getElementById('review-char-count').className = 'text-gray-500';
    }
}

function addReviewPhoto() {
    showToast('照片上传功能开发中...', 'info');
}

function voteReviewHelpful(reviewId, isHelpful) {
    if (!AppState.currentUser) {
        showToast('请先登录后再投票', 'warning');
        showAuthModal('login');
        return;
    }
    
    ReviewManager.voteReviewHelpful(reviewId, AppState.currentUser.id, isHelpful);
    
    // 更新UI
    const reviewElement = document.querySelector(`[onclick*="voteReviewHelpful(${reviewId}"]`).closest('.review-item');
    if (reviewElement) {
        // 重新渲染评价项
        const review = MockData.reviews.find(r => r.id === reviewId);
        if (review) {
            const newReviewElement = document.createElement('div');
            newReviewElement.innerHTML = ReviewUI.renderReviewItem(review);
            reviewElement.parentNode.replaceChild(newReviewElement.firstElementChild, reviewElement);
        }
    }
}

function showReviewPhoto(photoUrl) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="relative max-w-4xl max-h-full p-4">
            <img src="${photoUrl}" alt="评价图片" class="max-w-full max-h-full object-contain rounded-lg">
            <button class="absolute top-2 right-2 btn btn-circle btn-ghost" onclick="this.closest('.fixed').remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.remove();
        }
    });
}

function refreshRestaurantDetail(restaurantId) {
    // 刷新餐厅详情页面的评价部分
    const reviewsContainer = document.getElementById('restaurant-reviews');
    if (reviewsContainer) {
        const statistics = ReviewManager.getReviewStatistics(restaurantId);
        const reviewsData = ReviewManager.getRestaurantReviews(restaurantId, { limit: 5 });
        
        reviewsContainer.innerHTML = ReviewUI.renderReviewStatistics(statistics) + 
            ReviewUI.renderReviewList(reviewsData.reviews);
    }
}

// 导出函数供其他模块使用
window.ReviewManager = ReviewManager;
window.ReviewUI = ReviewUI;
window.showReviewForm = showReviewForm;
window.submitReview = submitReview;
window.voteReviewHelpful = voteReviewHelpful;
window.refreshRestaurantDetail = refreshRestaurantDetail;