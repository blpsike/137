// 电商网站核心JavaScript功能
class EcommerceApp {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.products = [];
        this.init();
    }

    init() {
        this.loadProducts();
        this.bindEvents();
        this.updateCartCount();
    }

    // 内置商品数据（避免网络请求失败）
    getDefaultProducts() {
        return [
            { id: "1", name: "特惠推荐", price: 99, originalPrice: 199, rating: 4.8, sold: 1234, description: "精选特惠商品，限时抢购", image: "img/goods.jpg" },
            { id: "2", name: "爆款好物", price: 199, originalPrice: 399, rating: 4.9, sold: 2345, description: "人气爆款，品质保证", image: "img/recommend1.png" },
            { id: "3", name: "节日礼品", price: 299, originalPrice: 599, rating: 4.7, sold: 987, description: "精美礼品，送礼佳选", image: "img/recommend2.png" },
            { id: "4", name: "鲜花园艺", price: 399, originalPrice: 699, rating: 4.6, sold: 765, description: "鲜花绿植，美化生活", image: "img/recommend3.png" },
            { id: "5", name: "精选商品", price: 499, originalPrice: 899, rating: 4.9, sold: 1543, description: "精选好物，品质生活", image: "img/recommend4.png" },
            { id: "6", name: "品质家电", price: 899, originalPrice: 1299, rating: 4.8, sold: 432, description: "智能家电，便捷生活", image: "img/home5.png" },
            { id: "7", name: "潮流服饰", price: 129, originalPrice: 299, rating: 4.7, sold: 876, description: "时尚穿搭，潮流之选", image: "img/home6.png" },
            { id: "8", name: "美妆个护", price: 89, originalPrice: 199, rating: 4.8, sold: 2341, description: "美妆护肤，焕发光彩", image: "img/home7.png" },
            { id: "9", name: "数码尖货", price: 599, originalPrice: 999, rating: 4.9, sold: 654, description: "数码产品，科技前沿", image: "img/home8.png" },
            { id: "10", name: "扫码下载", price: 0, originalPrice: 0, rating: 5, sold: 9999, description: "扫描二维码下载APP", image: "img/qrcode.png" }
        ];
    }

    // 加载商品数据
    async loadProducts() {
        try {
            const response = await fetch('data/products.json');
            if (response.ok) {
                this.products = await response.json();
            } else {
                this.products = this.getDefaultProducts();
            }
        } catch (error) {
            console.error('加载商品数据失败，使用默认数据:', error);
            this.products = this.getDefaultProducts();
        }
        
        // 如果在商品详情页，渲染商品
        if (window.location.pathname.includes('detail.html')) {
            const urlParams = new URLSearchParams(window.location.search);
            const productId = urlParams.get('id');
            if (productId) {
                this.renderProductDetail(productId);
            }
        }
        
        // 如果在购物车页，渲染购物车
        if (window.location.pathname.includes('cart.html')) {
            this.renderCartItems();
        }
        
        // 如果在结算页，渲染订单摘要
        if (window.location.pathname.includes('checkout.html')) {
            this.renderCheckoutItems();
        }
    }

    // 绑定事件监听器
    bindEvents() {
        // 登录表单提交
        if (document.getElementById('loginForm')) {
            document.getElementById('loginForm').addEventListener('submit', this.handleLogin.bind(this));
        }

        // 注册表单提交
        if (document.getElementById('registerForm')) {
            document.getElementById('registerForm').addEventListener('submit', this.handleRegister.bind(this));
        }

        // 购物车按钮点击（商品详情页）
        if (document.getElementById('add-to-cart')) {
            document.getElementById('add-to-cart').addEventListener('click', this.addToCart.bind(this));
        }

        // 立即购买按钮
        if (document.getElementById('buy-now')) {
            document.getElementById('buy-now').addEventListener('click', this.buyNow.bind(this));
        }

        // 结算按钮点击（购物车页）
        if (document.getElementById('checkout-btn')) {
            document.getElementById('checkout-btn').addEventListener('click', () => {
                if (this.cart.length === 0) {
                    alert('购物车为空，无法结算');
                    return;
                }
                window.location.href = 'checkout.html';
            });
        }

        // 数量选择器（商品详情页）
        if (document.getElementById('decrease-qty')) {
            document.getElementById('decrease-qty').addEventListener('click', this.decreaseQuantity.bind(this));
        }
        if (document.getElementById('increase-qty')) {
            document.getElementById('increase-qty').addEventListener('click', this.increaseQuantity.bind(this));
        }

        // 结算表单提交（结算页）
        if (document.getElementById('checkout-form')) {
            document.getElementById('checkout-form').addEventListener('submit', this.handleCheckout.bind(this));
        }
    }

    // 处理登录
    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        if (!email || !password) {
            alert('请输入邮箱和密码');
            return;
        }
        
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify({ email, name: email.split('@')[0] }));
        alert('登录成功！');
        window.location.href = 'index.html';
    }

    // 处理注册
    handleRegister(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (!username || !email || !password) {
            alert('请填写完整信息');
            return;
        }
        if (password !== confirmPassword) {
            alert('两次输入的密码不一致');
            return;
        }

        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify({ email, name: username }));
        alert('注册成功！');
        window.location.href = 'index.html';
    }

    // 添加到购物车
    addToCart(e) {
        const productId = e.target.dataset.productId || this.getCurrentProductId();
        const quantity = parseInt(document.getElementById('quantity')?.value) || 1;
        
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            const product = this.products.find(p => p.id == productId);
            if (product) {
                this.cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    quantity: quantity
                });
            }
        }
        
        this.saveCart();
        this.updateCartCount();
        alert('商品已添加到购物车！');
    }

    // 立即购买
    buyNow() {
        const productId = this.getCurrentProductId();
        const quantity = parseInt(document.getElementById('quantity')?.value) || 1;
        
        const product = this.products.find(p => p.id == productId);
        if (product) {
            // 清空购物车，只放入当前商品
            this.cart = [{
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity
            }];
            this.saveCart();
            window.location.href = 'checkout.html';
        }
    }

    // 获取当前页面商品ID
    getCurrentProductId() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    // 减少数量
    decreaseQuantity() {
        const qtyInput = document.getElementById('quantity');
        let currentQty = parseInt(qtyInput.value);
        if (currentQty > 1) {
            qtyInput.value = currentQty - 1;
        }
    }

    // 增加数量
    increaseQuantity() {
        const qtyInput = document.getElementById('quantity');
        let currentQty = parseInt(qtyInput.value);
        qtyInput.value = currentQty + 1;
    }

    // 保存购物车到本地存储
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    // 更新购物车计数
    updateCartCount() {
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            el.textContent = count;
        });
    }

    // 处理结算
    handleCheckout(e) {
        e.preventDefault();
        
        if (this.cart.length === 0) {
            alert('购物车为空，无法结算');
            return;
        }

        const receiverName = document.getElementById('receiver-name').value;
        const address = document.getElementById('address').value;
        const phone = document.getElementById('phone').value;

        if (!receiverName || !address || !phone) {
            alert('请填写完整的收货信息');
            return;
        }

        const order = {
            id: Date.now(),
            items: [...this.cart],
            total: this.calculateTotal(),
            receiverName,
            address,
            phone,
            paymentMethod: document.querySelector('input[name="payment"]:checked')?.value || 'alipay',
            date: new Date().toISOString()
        };

        this.cart = [];
        this.saveCart();
        this.updateCartCount();

        let orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));

        alert('订单提交成功！我们会尽快为您发货。');
        window.location.href = 'index.html';
    }

    // 计算总价
    calculateTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // 渲染购物车商品
    renderCartItems() {
        const cartItemsContainer = document.getElementById('cart-items');
        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center;padding:40px;">购物车是空的，去<a href="index.html">逛逛</a>吧~</p>';
            document.getElementById('cart-total').textContent = '0.00';
            return;
        }

        let cartHTML = '';
        let total = 0;

        this.cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            cartHTML += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" style="width:80px;height:80px;object-fit:cover;">
                    <div class="item-details" style="flex:1;padding:0 15px;">
                        <h3>${item.name}</h3>
                        <p class="price" style="color:#1677ff;font-weight:bold;">¥${item.price.toFixed(2)}</p>
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="app.updateCartItem(${index}, ${item.quantity - 1})">-</button>
                            <span class="quantity" style="margin:0 10px;">${item.quantity}</span>
                            <button class="quantity-btn" onclick="app.updateCartItem(${index}, ${item.quantity + 1})">+</button>
                        </div>
                        <button class="remove-btn" onclick="app.removeItemFromCart(${index})" style="margin-top:8px;">删除</button>
                    </div>
                    <div class="item-total" style="font-weight:bold;">¥${itemTotal.toFixed(2)}</div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = cartHTML;
        document.getElementById('cart-total').textContent = total.toFixed(2);
    }

    // 渲染结算页订单商品
    renderCheckoutItems() {
        const orderItemsContainer = document.getElementById('order-items');
        if (!orderItemsContainer) return;

        if (this.cart.length === 0) {
            orderItemsContainer.innerHTML = '<p>购物车为空，无法结算</p>';
            document.getElementById('order-total').textContent = '0.00';
            return;
        }

        let itemsHTML = '';
        let total = 0;

        this.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            itemsHTML += `
                <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee;">
                    <span>${item.name} x ${item.quantity}</span>
                    <span>¥${itemTotal.toFixed(2)}</span>
                </div>
            `;
        });

        orderItemsContainer.innerHTML = itemsHTML;
        document.getElementById('order-total').textContent = total.toFixed(2);
    }

    // 更新购物车中的商品数量
    updateCartItem(index, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItemFromCart(index);
            return;
        }
        this.cart[index].quantity = newQuantity;
        this.saveCart();
        this.renderCartItems();
        this.updateCartCount();
    }

    // 从购物车移除商品
    removeItemFromCart(index) {
        this.cart.splice(index, 1);
        this.saveCart();
        this.renderCartItems();
        this.updateCartCount();
    }

    // 渲染商品详情页
    renderProductDetail(productId) {
        const product = this.products.find(p => p.id == productId);
        if (!product) {
            console.error('未找到商品');
            document.getElementById('product-title').textContent = '商品不存在';
            return;
        }

        if (document.getElementById('main-product-image')) {
            document.getElementById('main-product-image').src = product.image;
        }
        if (document.getElementById('product-title')) {
            document.getElementById('product-title').textContent = product.name;
        }
        if (document.getElementById('product-price')) {
            document.getElementById('product-price').textContent = product.price.toFixed(2);
        }
        if (document.getElementById('product-original-price')) {
            document.getElementById('product-original-price').textContent = product.originalPrice ? product.originalPrice.toFixed(2) : product.price.toFixed(2);
        }
        if (document.getElementById('product-description-text')) {
            document.getElementById('product-description-text').textContent = product.description;
        }
        if (document.getElementById('product-rating')) {
            document.getElementById('product-rating').textContent = product.rating;
        }
        if (document.getElementById('product-sold')) {
            document.getElementById('product-sold').textContent = product.sold;
        }
        
        const addToCartBtn = document.getElementById('add-to-cart');
        if (addToCartBtn) {
            addToCartBtn.dataset.productId = product.id;
        }
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new EcommerceApp();
});