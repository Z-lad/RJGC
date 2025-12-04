// 风味寻踪 - 地图和AR导航功能
// Taste Trekker - Maps and AR Navigation

// 地图配置
const MapConfig = {
    defaultCenter: { lat: 39.9042, lng: 116.4074 }, // 北京
    defaultZoom: 13,
    maxZoom: 18,
    minZoom: 3,
    
    mapStyles: {
        standard: 'mapbox://styles/mapbox/streets-v11',
        satellite: 'mapbox://styles/mapbox/satellite-v9',
        dark: 'mapbox://styles/mapbox/dark-v10',
        light: 'mapbox://styles/mapbox/light-v10'
    },
    
    markers: {
        restaurant: {
            color: '#ef4444',
            size: 'large',
            symbol: 'restaurant'
        },
        user: {
            color: '#3b82f6',
            size: 'medium',
            symbol: 'star'
        },
        destination: {
            color: '#10b981',
            size: 'large',
            symbol: 'marker'
        }
    },
    
    arConfig: {
        enableAR: true,
        arMode: 'compass', // compass, gps, hybrid
        maxDistance: 1000, // 最大AR导航距离（米）
        updateInterval: 1000, // 更新间隔（毫秒）
        compassAccuracy: 15 // 指南针精度（度）
    }
};

// 地图管理器
const MapManager = {
    map: null,
    userMarker: null,
    restaurantMarkers: [],
    navigationRoute: null,
    userLocation: null,
    watchId: null,
    
    // 初始化地图
    init: function() {
        this.setupMapContainer();
        this.loadMapScript();
        this.setupLocationTracking();
        this.setupARNavigation();
        this.setupMapControls();
        
        console.log('🗺️ 地图管理器初始化完成');
    },
    
    // 设置地图容器
    setupMapContainer: function() {
        const mapContainer = document.createElement('div');
        mapContainer.id = 'map-container';
        mapContainer.className = 'map-container fixed inset-0 bg-gray-100 z-40 hidden';
        mapContainer.innerHTML = `
            <div id="map" class="w-full h-full"></div>
            <div class="map-controls absolute top-4 right-4 bg-white rounded-lg shadow-lg p-2 space-y-2">
                <button class="btn btn-sm btn-ghost" onclick="MapManager.toggleMapStyle()" title="切换地图样式">
                    <i class="fas fa-layer-group"></i>
                </button>
                <button class="btn btn-sm btn-ghost" onclick="MapManager.locateUser()" title="定位我的位置">
                    <i class="fas fa-location-arrow"></i>
                </button>
                <button class="btn btn-sm btn-ghost" onclick="MapManager.toggleARNavigation()" title="AR导航">
                    <i class="fas fa-camera"></i>
                </button>
                <button class="btn btn-sm btn-ghost" onclick="MapManager.closeMap()" title="关闭地图">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="map-info absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
                <div class="text-sm text-gray-600">
                    <div>📍 <span id="user-location-status">正在定位...</span></div>
                    <div>🎯 <span id="nearest-restaurant">搜索中...</span></div>
                </div>
            </div>
            <div class="ar-navigation-panel absolute inset-0 bg-black bg-opacity-90 z-50 hidden">
                <div class="ar-header absolute top-4 left-4 right-4 flex justify-between items-center text-white">
                    <h3 class="text-lg font-bold">AR导航</h3>
                    <button class="btn btn-ghost btn-sm text-white" onclick="MapManager.toggleARNavigation()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="ar-viewport w-full h-full relative">
                    <video id="ar-camera" class="w-full h-full object-cover" autoplay playsinline></video>
                    <canvas id="ar-overlay" class="absolute inset-0 w-full h-full"></canvas>
                    <div class="ar-direction absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div class="ar-compass w-20 h-20 border-4 border-white rounded-full relative">
                            <div class="ar-needle w-1 h-8 bg-red-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-full origin-bottom"></div>
                            <div class="ar-center w-3 h-3 bg-white rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                        </div>
                    </div>
                    <div class="ar-info absolute bottom-4 left-4 right-4 bg-black bg-opacity-70 text-white p-4 rounded-lg">
                        <div class="ar-distance text-xl font-bold mb-2">距离: <span id="ar-distance">--</span></div>
                        <div class="ar-direction-text text-sm mb-1">方向: <span id="ar-direction">--</span></div>
                        <div class="ar-time text-sm">预计时间: <span id="ar-time">--</span></div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(mapContainer);
        
        // 添加地图样式
        const style = document.createElement('style');
        style.textContent = `
            .map-container { transition: all 0.3s ease; }
            .map-controls { backdrop-filter: blur(10px); }
            .map-info { backdrop-filter: blur(10px); }
            .ar-navigation-panel { backdrop-filter: blur(5px); }
            .ar-compass { animation: rotate 2s linear infinite; }
            .ar-needle { transition: transform 0.3s ease; }
            @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            .restaurant-marker { cursor: pointer; transition: all 0.2s ease; }
            .restaurant-marker:hover { transform: scale(1.1); }
            .user-marker { animation: pulse 2s infinite; }
            @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        `;
        document.head.appendChild(style);
    },
    
    // 加载地图脚本
    loadMapScript: function() {
        // 使用Mapbox GL JS作为地图库
        const script = document.createElement('script');
        script.src = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js';
        script.onload = () => {
            this.initializeMap();
        };
        document.head.appendChild(script);
        
        const link = document.createElement('link');
        link.href = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
    },
    
    // 初始化地图
    initializeMap: function() {
        // 注意：这里使用模拟的地图功能，实际使用时需要Mapbox访问令牌
        mapboxgl.accessToken = 'YOUR_MAPBOX_ACCESS_TOKEN';
        
        this.map = new mapboxgl.Map({
            container: 'map',
            style: MapConfig.mapStyles.standard,
            center: MapConfig.defaultCenter,
            zoom: MapConfig.defaultZoom,
            maxZoom: MapConfig.maxZoom,
            minZoom: MapConfig.minZoom
        });
        
        this.map.on('load', () => {
            this.addRestaurantMarkers();
            this.setupMapInteractions();
            this.updateLocationStatus();
        });
    },
    
    // 设置位置跟踪
    setupLocationTracking: function() {
        if ('geolocation' in navigator) {
            const options = {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            };
            
            this.watchId = navigator.geolocation.watchPosition(
                (position) => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    };
                    
                    this.updateUserMarker();
                    this.findNearestRestaurant();
                    this.updateLocationStatus();
                },
                (error) => {
                    console.error('位置获取失败:', error);
                    this.handleLocationError(error);
                },
                options
            );
        } else {
            this.handleLocationError({ code: 0, message: '浏览器不支持地理定位' });
        }
    },
    
    // 更新用户标记
    updateUserMarker: function() {
        if (!this.userLocation) return;
        
        if (this.userMarker) {
            this.userMarker.setLngLat([this.userLocation.lng, this.userLocation.lat]);
        } else if (this.map) {
            // 创建用户位置标记
            const el = document.createElement('div');
            el.className = 'user-marker';
            el.innerHTML = `
                <div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg relative">
                    <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping"></div>
                </div>
            `;
            
            this.userMarker = new mapboxgl.Marker(el)
                .setLngLat([this.userLocation.lng, this.userLocation.lat])
                .addTo(this.map);
            
            // 将地图中心移动到用户位置
            this.map.flyTo({
                center: [this.userLocation.lng, this.userLocation.lat],
                zoom: 15,
                duration: 2000
            });
        }
    },
    
    // 添加餐厅标记
    addRestaurantMarkers: function() {
        if (!this.map) return;
        
        // 获取附近的餐厅（模拟数据）
        const restaurants = this.getNearbyRestaurants();
        
        restaurants.forEach(restaurant => {
            const el = document.createElement('div');
            el.className = 'restaurant-marker';
            el.innerHTML = `
                <div class="w-8 h-8 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold">
                    🍽️
                </div>
            `;
            
            el.addEventListener('click', () => {
                this.showRestaurantInfo(restaurant);
            });
            
            const marker = new mapboxgl.Marker(el)
                .setLngLat([restaurant.lng, restaurant.lat])
                .addTo(this.map);
            
            this.restaurantMarkers.push(marker);
        });
    },
    
    // 获取附近餐厅（模拟数据）
    getNearbyRestaurants: function() {
        const baseLocation = this.userLocation || MapConfig.defaultCenter;
        
        return [
            {
                id: 1,
                name: '老北京炸酱面馆',
                lat: baseLocation.lat + 0.001,
                lng: baseLocation.lng + 0.001,
                cuisine: '北京菜',
                rating: 4.5,
                distance: 150,
                description: '传统老北京风味'
            },
            {
                id: 2,
                name: '川味轩',
                lat: baseLocation.lat - 0.002,
                lng: baseLocation.lng + 0.0015,
                cuisine: '川菜',
                rating: 4.2,
                distance: 280,
                description: '正宗四川口味'
            },
            {
                id: 3,
                name: '粤式茶餐厅',
                lat: baseLocation.lat + 0.0015,
                lng: baseLocation.lng - 0.002,
                cuisine: '粤菜',
                rating: 4.0,
                distance: 320,
                description: '港式茶餐厅'
            },
            {
                id: 4,
                name: '日式料理屋',
                lat: baseLocation.lat - 0.001,
                lng: baseLocation.lng - 0.001,
                cuisine: '日料',
                rating: 4.7,
                distance: 200,
                description: '新鲜日料'
            },
            {
                id: 5,
                name: '意式披萨店',
                lat: baseLocation.lat + 0.002,
                lng: baseLocation.lng + 0.002,
                cuisine: '意大利菜',
                rating: 4.3,
                distance: 400,
                description: '正宗意式披萨'
            }
        ];
    },
    
    // 显示餐厅信息
    showRestaurantInfo: function(restaurant) {
        const popup = new mapboxgl.Popup()
            .setLngLat([restaurant.lng, restaurant.lat])
            .setHTML(`
                <div class="p-2">
                    <h3 class="font-bold text-lg mb-1">${restaurant.name}</h3>
                    <p class="text-sm text-gray-600 mb-2">${restaurant.description}</p>
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">${restaurant.cuisine}</span>
                        <span class="text-sm font-semibold">⭐ ${restaurant.rating}</span>
                    </div>
                    <div class="text-xs text-gray-500 mb-3">距离: ${restaurant.distance}米</div>
                    <div class="flex space-x-2">
                        <button class="btn btn-xs btn-primary" onclick="MapManager.navigateToRestaurant(${restaurant.id})">
                            导航
                        </button>
                        <button class="btn btn-xs btn-outline" onclick="MapManager.viewRestaurantDetails(${restaurant.id})">
                            详情
                        </button>
                    </div>
                </div>
            `)
            .addTo(this.map);
    },
    
    // 导航到餐厅
    navigateToRestaurant: function(restaurantId) {
        const restaurant = this.getNearbyRestaurants().find(r => r.id === restaurantId);
        if (!restaurant || !this.userLocation) return;
        
        // 创建导航路线
        this.createNavigationRoute(this.userLocation, restaurant);
        
        // 显示AR导航选项
        if (this.calculateDistance(this.userLocation, restaurant) <= MapConfig.arConfig.maxDistance) {
            this.showARNavigationOption(restaurant);
        }
    },
    
    // 创建导航路线
    createNavigationRoute: function(from, to) {
        if (!this.map) return;
        
        // 移除现有路线
        if (this.navigationRoute) {
            this.map.removeLayer('navigation-route');
            this.map.removeSource('navigation-route');
        }
        
        // 模拟导航路线（实际应用中应使用真实的路径规划API）
        const route = this.generateRoute(from, to);
        
        this.map.addSource('navigation-route', {
            type: 'geojson',
            data: {
                type: 'Feature',
                properties: {},
                geometry: {
                    type: 'LineString',
                    coordinates: route
                }
            }
        });
        
        this.map.addLayer({
            id: 'navigation-route',
            type: 'line',
            source: 'navigation-route',
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#3b82f6',
                'line-width': 4,
                'line-opacity': 0.8
            }
        });
        
        this.navigationRoute = route;
        
        // 调整地图视野以显示整个路线
        const bounds = new mapboxgl.LngLatBounds();
        route.forEach(coord => bounds.extend(coord));
        this.map.fitBounds(bounds, { padding: 50 });
    },
    
    // 生成模拟路线
    generateRoute: function(from, to) {
        // 简单的直线路线生成（实际应用中应使用真实的路径规划）
        const steps = 20;
        const route = [];
        
        for (let i = 0; i <= steps; i++) {
            const lat = from.lat + (to.lat - from.lat) * (i / steps);
            const lng = from.lng + (to.lng - from.lng) * (i / steps);
            route.push([lng, lat]);
        }
        
        return route;
    },
    
    // 显示AR导航选项
    showARNavigationOption: function(restaurant) {
        const modal = document.createElement('div');
        modal.className = 'ar-option-modal fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-md mx-4">
                <h3 class="text-xl font-bold mb-4">选择导航方式</h3>
                <div class="space-y-3">
                    <button class="btn btn-primary w-full" onclick="MapManager.startARNavigation(${restaurant.id}); this.closest('.ar-option-modal').remove()">
                        <i class="fas fa-camera mr-2"></i>AR导航
                    </button>
                    <button class="btn btn-outline w-full" onclick="MapManager.startRegularNavigation(${restaurant.id}); this.closest('.ar-option-modal').remove()">
                        <i class="fas fa-map mr-2"></i>地图导航
                    </button>
                    <button class="btn btn-ghost w-full" onclick="this.closest('.ar-option-modal').remove()">
                        取消
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    },
    
    // 设置AR导航
    setupARNavigation: function() {
        this.arStream = null;
        this.arVideo = null;
        this.arCanvas = null;
        this.arContext = null;
        this.arDestination = null;
        this.arUpdateInterval = null;
        this.deviceOrientation = null;
    },
    
    // 开始AR导航
    startARNavigation: function(restaurantId) {
        const restaurant = this.getNearbyRestaurants().find(r => r.id === restaurantId);
        if (!restaurant || !this.userLocation) return;
        
        this.arDestination = restaurant;
        
        // 显示AR面板
        document.querySelector('.ar-navigation-panel').classList.remove('hidden');
        
        // 启动摄像头
        this.startCamera();
        
        // 设置设备方向监听
        this.setupDeviceOrientation();
        
        // 开始AR更新循环
        this.startARUpdateLoop();
    },
    
    // 启动摄像头
    startCamera: function() {
        const video = document.getElementById('ar-camera');
        const canvas = document.getElementById('ar-overlay');
        
        if (!video || !canvas) return;
        
        this.arVideo = video;
        this.arCanvas = canvas;
        this.arContext = canvas.getContext('2d');
        
        // 设置画布大小
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // 获取摄像头权限
        navigator.mediaDevices.getUserMedia({
            video: { 
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        })
        .then(stream => {
            this.arStream = stream;
            video.srcObject = stream;
            
            video.onloadedmetadata = () => {
                video.play();
                this.drawAROverlay();
            };
        })
        .catch(error => {
            console.error('摄像头访问失败:', error);
            this.handleCameraError(error);
        });
    },
    
    // 设置设备方向
    setupDeviceOrientation: function() {
        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', (event) => {
                this.deviceOrientation = {
                    alpha: event.alpha, // 指南针方向
                    beta: event.beta,   // 前后倾斜
                    gamma: event.gamma  // 左右倾斜
                };
            });
        }
    },
    
    // 开始AR更新循环
    startARUpdateLoop: function() {
        this.arUpdateInterval = setInterval(() => {
            this.updateARNavigation();
        }, MapConfig.arConfig.updateInterval);
    },
    
    // 更新AR导航
    updateARNavigation: function() {
        if (!this.arDestination || !this.userLocation || !this.deviceOrientation) return;
        
        const distance = this.calculateDistance(this.userLocation, this.arDestination);
        const bearing = this.calculateBearing(this.userLocation, this.arDestination);
        const heading = this.deviceOrientation.alpha;
        
        // 更新距离和方向信息
        document.getElementById('ar-distance').textContent = `${distance.toFixed(0)}米`;
        document.getElementById('ar-direction').textContent = this.getDirectionText(bearing);
        document.getElementById('ar-time').textContent = this.calculateWalkingTime(distance);
        
        // 更新指南针
        this.updateCompass(bearing, heading);
        
        // 绘制AR叠加层
        this.drawAROverlay();
    },
    
    // 更新指南针
    updateCompass: function(targetBearing, currentHeading) {
        const needle = document.querySelector('.ar-needle');
        if (!needle) return;
        
        // 计算相对方向
        let relativeBearing = targetBearing - currentHeading;
        if (relativeBearing < 0) relativeBearing += 360;
        if (relativeBearing > 180) relativeBearing -= 360;
        
        // 更新指针方向
        needle.style.transform = `translateX(-50%) rotate(${relativeBearing}deg)`;
    },
    
    // 绘制AR叠加层
    drawAROverlay: function() {
        if (!this.arContext || !this.arCanvas) return;
        
        // 清空画布
        this.arContext.clearRect(0, 0, this.arCanvas.width, this.arCanvas.height);
        
        // 绘制导航信息
        this.drawNavigationInfo();
        
        // 绘制距离指示器
        this.drawDistanceIndicator();
        
        // 绘制方向箭头
        this.drawDirectionArrow();
    },
    
    // 绘制导航信息
    drawNavigationInfo: function() {
        if (!this.arContext) return;
        
        const ctx = this.arContext;
        const canvas = this.arCanvas;
        
        // 设置样式
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(20, 20, 200, 80);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Arial';
        ctx.fillText(`距离: ${document.getElementById('ar-distance').textContent}`, 30, 45);
        ctx.fillText(`方向: ${document.getElementById('ar-direction').textContent}`, 30, 70);
        ctx.fillText(`时间: ${document.getElementById('ar-time').textContent}`, 30, 95);
    },
    
    // 绘制距离指示器
    drawDistanceIndicator: function() {
        if (!this.arContext || !this.arDestination) return;
        
        const ctx = this.arContext;
        const canvas = this.arCanvas;
        const distance = this.calculateDistance(this.userLocation, this.arDestination);
        
        // 计算指示器位置
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(canvas.width, canvas.height) * 0.3;
        
        // 绘制圆形指示器
        ctx.strokeStyle = distance < 50 ? '#10b981' : distance < 200 ? '#f59e0b' : '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.stroke();
        
        // 绘制距离文字
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${distance.toFixed(0)}m`, centerX, centerY + 8);
    },
    
    // 绘制方向箭头
    drawDirectionArrow: function() {
        if (!this.arContext || !this.deviceOrientation || !this.arDestination) return;
        
        const ctx = this.arContext;
        const canvas = this.arCanvas;
        
        const bearing = this.calculateBearing(this.userLocation, this.arDestination);
        const heading = this.deviceOrientation.alpha;
        
        // 计算相对方向
        let relativeBearing = bearing - heading;
        if (relativeBearing < 0) relativeBearing += 360;
        if (relativeBearing > 180) relativeBearing -= 360;
        
        // 绘制箭头
        const centerX = canvas.width / 2;
        const centerY = canvas.height * 0.7;
        const arrowSize = 40;
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(relativeBearing * Math.PI / 180);
        
        // 箭头主体
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.moveTo(0, -arrowSize);
        ctx.lineTo(-arrowSize/3, 0);
        ctx.lineTo(0, -arrowSize/3);
        ctx.lineTo(arrowSize/3, 0);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    },
    
    // 计算距离
    calculateDistance: function(from, to) {
        const R = 6371e3; // 地球半径（米）
        const φ1 = from.lat * Math.PI / 180;
        const φ2 = to.lat * Math.PI / 180;
        const Δφ = (to.lat - from.lat) * Math.PI / 180;
        const Δλ = (to.lng - from.lng) * Math.PI / 180;
        
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        
        return R * c;
    },
    
    // 计算方位角
    calculateBearing: function(from, to) {
        const φ1 = from.lat * Math.PI / 180;
        const φ2 = to.lat * Math.PI / 180;
        const Δλ = (to.lng - from.lng) * Math.PI / 180;
        
        const y = Math.sin(Δλ) * Math.cos(φ2);
        const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
        
        const θ = Math.atan2(y, x);
        
        return (θ * 180 / Math.PI + 360) % 360;
    },
    
    // 获取方向文本
    getDirectionText: function(bearing) {
        const directions = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
        const index = Math.round(bearing / 45) % 8;
        return directions[index];
    },
    
    // 计算步行时间
    calculateWalkingTime: function(distance) {
        const walkingSpeed = 1.2; // 米/秒
        const time = distance / walkingSpeed;
        
        if (time < 60) {
            return `${Math.round(time)}秒`;
        } else if (time < 3600) {
            return `${Math.round(time / 60)}分钟`;
        } else {
            return `${Math.round(time / 3600)}小时`;
        }
    },
    
    // 查找最近的餐厅
    findNearestRestaurant: function() {
        if (!this.userLocation) return;
        
        const restaurants = this.getNearbyRestaurants();
        let nearest = null;
        let minDistance = Infinity;
        
        restaurants.forEach(restaurant => {
            const distance = this.calculateDistance(this.userLocation, restaurant);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = restaurant;
            }
        });
        
        if (nearest) {
            document.getElementById('nearest-restaurant').textContent = 
                `${nearest.name} (${minDistance.toFixed(0)}米)`;
        }
    },
    
    // 更新位置状态
    updateLocationStatus: function() {
        if (this.userLocation) {
            document.getElementById('user-location-status').textContent = 
                `精度: ±${this.userLocation.accuracy.toFixed(0)}米`;
        } else {
            document.getElementById('user-location-status').textContent = '定位中...';
        }
    },
    
    // 处理位置错误
    handleLocationError: function(error) {
        let message = '无法获取您的位置';
        
        switch (error.code) {
            case error.PERMISSION_DENIED:
                message = '位置权限被拒绝';
                break;
            case error.POSITION_UNAVAILABLE:
                message = '位置信息不可用';
                break;
            case error.TIMEOUT:
                message = '位置获取超时';
                break;
        }
        
        document.getElementById('user-location-status').textContent = message;
        showToast(message, 'warning');
    },
    
    // 处理摄像头错误
    handleCameraError: function(error) {
        showToast('摄像头访问失败，将使用地图导航', 'warning');
        this.startRegularNavigation(this.arDestination?.id);
    },
    
    // 切换地图样式
    toggleMapStyle: function() {
        if (!this.map) return;
        
        const styles = Object.values(MapConfig.mapStyles);
        const currentStyle = this.map.getStyle().sprite;
        const currentIndex = styles.findIndex(style => currentStyle.includes(style.split('/').pop()));
        const nextIndex = (currentIndex + 1) % styles.length;
        
        this.map.setStyle(styles[nextIndex]);
    },
    
    // 定位用户
    locateUser: function() {
        if (this.userLocation && this.map) {
            this.map.flyTo({
                center: [this.userLocation.lng, this.userLocation.lat],
                zoom: 15,
                duration: 2000
            });
        } else {
            showToast('正在获取位置...', 'info');
        }
    },
    
    // 切换AR导航
    toggleARNavigation: function() {
        const arPanel = document.querySelector('.ar-navigation-panel');
        
        if (arPanel.classList.contains('hidden')) {
            // 开始AR导航
            const nearestRestaurant = this.getNearbyRestaurants()[0];
            if (nearestRestaurant) {
                this.startARNavigation(nearestRestaurant.id);
            }
        } else {
            // 停止AR导航
            this.stopARNavigation();
        }
    },
    
    // 停止AR导航
    stopARNavigation: function() {
        // 停止摄像头
        if (this.arStream) {
            this.arStream.getTracks().forEach(track => track.stop());
            this.arStream = null;
        }
        
        // 停止更新循环
        if (this.arUpdateInterval) {
            clearInterval(this.arUpdateInterval);
            this.arUpdateInterval = null;
        }
        
        // 隐藏AR面板
        document.querySelector('.ar-navigation-panel').classList.add('hidden');
        
        // 重置AR数据
        this.arDestination = null;
        this.deviceOrientation = null;
    },
    
    // 开始常规导航
    startRegularNavigation: function(restaurantId) {
        const restaurant = this.getNearbyRestaurants().find(r => r.id === restaurantId);
        if (!restaurant) return;
        
        this.navigateToRestaurant(restaurantId);
        showToast('开始地图导航', 'info');
    },
    
    // 查看餐厅详情
    viewRestaurantDetails: function(restaurantId) {
        const restaurant = this.getNearbyRestaurants().find(r => r.id === restaurantId);
        if (!restaurant) return;
        
        // 触发餐厅详情显示事件
        window.dispatchEvent(new CustomEvent('show-restaurant-details', { 
            detail: { restaurantId: restaurantId } 
        }));
    },
    
    // 设置地图交互
    setupMapInteractions: function() {
        if (!this.map) return;
        
        // 添加地图点击事件
        this.map.on('click', (e) => {
            // 可以添加点击地图的功能
        });
        
        // 添加地图移动事件
        this.map.on('move', () => {
            // 更新可见餐厅
            this.updateVisibleRestaurants();
        });
    },
    
    // 更新可见餐厅
    updateVisibleRestaurants: function() {
        // 根据地图当前视野更新显示的餐厅
        if (!this.map) return;
        
        const bounds = this.map.getBounds();
        const visibleRestaurants = this.getNearbyRestaurants().filter(restaurant => {
            return bounds.contains([restaurant.lng, restaurant.lat]);
        });
        
        // 可以在这里更新餐厅列表UI
        console.log(`可见餐厅: ${visibleRestaurants.length}`);
    },
    
    // 关闭地图
    closeMap: function() {
        // 停止位置跟踪
        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
        
        // 停止AR导航
        this.stopARNavigation();
        
        // 移除地图
        if (this.map) {
            this.map.remove();
            this.map = null;
        }
        
        // 隐藏地图容器
        document.getElementById('map-container').classList.add('hidden');
        
        console.log('地图已关闭');
    },
    
    // 打开地图
    openMap: function() {
        const mapContainer = document.getElementById('map-container');
        mapContainer.classList.remove('hidden');
        
        // 如果地图还未初始化，初始化它
        if (!this.map && window.mapboxgl) {
            this.initializeMap();
        }
        
        // 重新开始位置跟踪
        this.setupLocationTracking();
    },
    
    // 设置地图控制
    setupMapControls: function() {
        // 添加键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (!this.map || document.getElementById('map-container').classList.contains('hidden')) return;
            
            switch (e.key) {
                case 'Escape':
                    this.closeMap();
                    break;
                case 'l':
                case 'L':
                    this.locateUser();
                    break;
                case 'm':
                case 'M':
                    this.toggleMapStyle();
                    break;
            }
        });
    }
};

// AR导航管理器
const ARNavigationManager = {
    // 初始化AR导航
    init: function() {
        this.setupARComponents();
        this.setupARControls();
        this.setupARTracking();
        
        console.log('📱 AR导航管理器初始化完成');
    },
    
    // 设置AR组件
    setupARComponents: function() {
        // 创建AR控制面板
        const arControls = document.createElement('div');
        arControls.className = 'ar-controls fixed top-4 left-4 z-50 hidden';
        arControls.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-3 space-y-2">
                <button class="btn btn-sm btn-ghost" onclick="ARNavigationManager.toggleARMode()" title="切换AR模式">
                    <i class="fas fa-exchange-alt"></i>
                </button>
                <button class="btn btn-sm btn-ghost" onclick="ARNavigationManager.calibrateCompass()" title="校准指南针">
                    <i class="fas fa-compass"></i>
                </button>
                <button class="btn btn-sm btn-ghost" onclick="ARNavigationManager.toggleARSound()" title="AR音效">
                    <i class="fas fa-volume-up"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(arControls);
    },
    
    // 设置AR控制
    setupARControls: function() {
        this.arMode = 'compass';
        this.arSoundEnabled = true;
        this.arCalibration = 0;
    },
    
    // 设置AR跟踪
    setupARTracking: function() {
        this.setupMotionTracking();
        this.setupVisualTracking();
    },
    
    // 设置运动跟踪
    setupMotionTracking: function() {
        if (window.DeviceMotionEvent) {
            window.addEventListener('devicemotion', (event) => {
                this.motionData = {
                    acceleration: event.acceleration,
                    accelerationIncludingGravity: event.accelerationIncludingGravity,
                    rotationRate: event.rotationRate,
                    interval: event.interval
                };
            });
        }
    },
    
    // 设置视觉跟踪
    setupVisualTracking: function() {
        // 这里可以实现基于计算机视觉的跟踪
        // 由于复杂性，这里提供基础框架
    },
    
    // 切换AR模式
    toggleARMode: function() {
        const modes = ['compass', 'gps', 'hybrid'];
        const currentIndex = modes.indexOf(this.arMode);
        this.arMode = modes[(currentIndex + 1) % modes.length];
        
        showToast(`AR模式: ${this.arMode}`, 'info');
    },
    
    // 校准指南针
    calibrateCompass: function() {
        // 实现指南针校准逻辑
        showToast('请按照屏幕指示移动设备以校准指南针', 'info');
    },
    
    // 切换AR音效
    toggleARSound: function() {
        this.arSoundEnabled = !this.arSoundEnabled;
        showToast(`AR音效: ${this.arSoundEnabled ? '开启' : '关闭'}`, 'info');
    }
};

// 全局函数
window.MapManager = MapManager;
window.ARNavigationManager = ARNavigationManager;

// 初始化地图和AR功能
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保其他组件已加载
    setTimeout(() => {
        MapManager.init();
        ARNavigationManager.init();
    }, 1000);
});

// 添加地图按钮到主界面
function addMapButton() {
    const mapButton = document.createElement('button');
    mapButton.className = 'btn btn-circle btn-primary fixed bottom-20 right-4 z-30 shadow-lg';
    mapButton.innerHTML = '<i class="fas fa-map-marked-alt"></i>';
    mapButton.onclick = () => MapManager.openMap();
    mapButton.title = '打开地图';
    
    document.body.appendChild(mapButton);
}

// 在页面加载完成后添加地图按钮
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(addMapButton, 2000);
});