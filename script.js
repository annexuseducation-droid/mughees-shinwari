// Initial Restaurant Data (Menu & Orders)
let menuItems = JSON.parse(localStorage.getItem('mughees_menu')) || [
    { id: 1, name: "Chicken Karahi", price: 1800, desc: "Fresh local chicken cooked in pure tomatoes and green chilies." },
    { id: 2, name: "Mutton Karahi", price: 2800, desc: "Tender mutton pieces sautéed with authentic Shinwari fat and spices." },
    { id: 3, name: "Dumba Karahi", price: 3500, desc: "Traditional fat-tail lamb karahi cooked with minimum spices for true flavor." },
    { id: 4, name: "Special Tikka", price: 450, desc: "Juicy charcoal-grilled chicken pieces marinated in special herbs." },
    { id: 5, name: "Fried Fish", price: 1200, desc: "Crispy local river fish spiced with traditional ajwain coating." },
    { id: 6, name: "Seekh Kabab", price: 400, desc: "Mouth-melting minced meat skewers grilled over open charcoal." },
    { id: 7, name: "Dam Pukht", price: 3800, desc: "Slow-cooked authentic lamb sealed in dough for hours." }
];

let cart = [];
let orders = JSON.parse(localStorage.getItem('mughees_orders')) || [];

// DOM Loaded Initialization
document.addEventListener('DOMContentLoaded', () => {
    renderMenu();
    renderAdminMenu();
    renderAdminOrders();

    // Admin Modal Logic
    const modal = document.getElementById('admin-modal');
    const adminBtn = document.getElementById('admin-toggle-btn');
    const closeBtn = document.getElementById('close-admin');

    adminBtn.onclick = () => modal.style.display = "block";
    closeBtn.onclick = () => modal.style.display = "none";
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = "none";
    };

    // Add Item Form Handler
    document.getElementById('add-item-form').onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('new-item-name').value;
        const price = Number(document.getElementById('new-item-price').value);
        const desc = document.getElementById('new-item-desc').value;

        const newItem = { id: Date.now(), name, price, desc };
        menuItems.push(newItem);
        saveMenu();
        renderMenu();
        renderAdminMenu();
        e.target.reset();
        alert('Menu item added successfully!');
    };

    // Checkout Form Handler
    document.getElementById('checkout-form').onsubmit = (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        const name = document.getElementById('cust-name').value;
        const phone = document.getElementById('cust-phone').value;
        const address = document.getElementById('cust-address').value;
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        const orderId = 'MS-' + Math.floor(1000 + Math.random() * 9000);

        const newOrder = {
            id: orderId,
            name,
            phone,
            address,
            items: [...cart],
            total,
            status: 'Dispatched to Kitchen'
        };

        orders.push(newOrder);
        localStorage.setItem('mughees_orders', JSON.stringify(orders));

        // Construct WhatsApp Message
        let message = `*New Order - Mughees Shinwari*\n`;
        message += `*Order ID:* ${orderId}\n`;
        message += `*Name:* ${name}\n`;
        message += `*Phone:* ${phone}\n`;
        message += `*Address:* ${address}\n\n*Items Ordered:*\n`;
        cart.forEach(item => {
            message += `- ${item.name}: Rs. ${item.price}\n`;
        });
        message += `\n*Total Bill:* Rs. ${total}`;

        const restaurantWhatsAppNumber = "923000000000"; // Replace with your WhatsApp number
        const whatsappURL = `https://wa.me/${restaurantWhatsAppNumber}?text=${encodeURIComponent(message)}`;

        // Clear Cart & Form
        cart = [];
        updateCartUI();
        e.target.reset();

        alert(`Order Placed Successfully! Your Order ID is ${orderId}. Redirecting to WhatsApp...`);
        window.open(whatsappURL, '_blank');
        renderAdminOrders();
    };
});

// Render Main User Menu
function renderMenu() {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = '';
    menuItems.forEach(item => {
        grid.innerHTML += `
            <div class="card">
                <div>
                    <h3>${item.name}</h3>
                    <p>${item.desc}</p>
                </div>
                <div>
                    <p class="price">Rs. ${item.price}</p>
                    <button onclick="addToCart('${item.name}', ${item.price})">Add to Cart</button>
                </div>
            </div>
        `;
    });
}

// Cart Functions
function addToCart(name, price) {
    cart.push({ name, price });
    updateCartUI();
}

function addPackageToCart(name, price) {
    cart.push({ name, price });
    updateCartUI();
    alert(`${name} added to cart!`);
}

function updateCartUI() {
    document.getElementById('cart-count').innerText = cart.length;
    const cartList = document.getElementById('cart-items');
    cartList.innerHTML = '';
    
    if (cart.length === 0) {
        cartList.innerHTML = '<li>Your cart is empty.</li>';
        document.getElementById('cart-total').innerText = '0';
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        cartList.innerHTML += `
            <li>
                <span>${item.name}</span>
                <span>Rs. ${item.price} <button onclick="removeFromCart(${index})" style="background:none; border:none; color:red; cursor:pointer; margin-left:10px;">&times;</button></span>
            </li>
        `;
    });
    document.getElementById('cart-total').innerText = total;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// Track Order Feature
function trackOrder() {
    const inputId = document.getElementById('track-id-input').value.trim();
    const resultDiv = document.getElementById('track-result');
    
    const foundOrder = orders.find(o => o.id.toUpperCase() === inputId.toUpperCase());
    
    if (foundOrder) {
        resultDiv.innerHTML = `Status for Order <span style="color:var(--primary-color);">${foundOrder.id}</span>: <br><span style="color:green;">${foundOrder.status}</span> (Delivery to: ${foundOrder.address})`;
    } else {
        resultDiv.innerHTML = `<span style="color:red;">Invalid Order ID. Please check and try again.</span>`;
    }
}

// Admin Panel Features
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

function renderAdminMenu() {
    const list = document.getElementById('admin-menu-list');
    list.innerHTML = '';
    menuItems.forEach((item, index) => {
        list.innerHTML += `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border-bottom:1px solid #ddd;">
                <span><b>${item.name}</b> - Rs. ${item.price}</span>
                <button onclick="deleteMenuItem(${index})" style="background:red; color:white; border:none; padding:5px 10px; border-radius:3px; cursor:pointer;">Delete</button>
            </div>
        `;
    });
}

function deleteMenuItem(index) {
    menuItems.splice(index, 1);
    saveMenu();
    renderMenu();
    renderAdminMenu();
}

function saveMenu() {
    localStorage.setItem('mughees_menu', JSON.stringify(menuItems));
}

function renderAdminOrders() {
    const ordersList = document.getElementById('admin-orders-list');
    ordersList.innerHTML = '';
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<p>No active orders found.</p>';
        return;
    }

    orders.forEach((order, index) => {
        ordersList.innerHTML += `
            <div style="background:#f1f1f1; padding:15px; border-radius:5px; margin-bottom:10px;">
                <p><b>Order ID:</b> ${order.id} | <b>Customer:</b> ${order.name} (${order.phone})</p>
                <p><b>Address:</b> ${order.address}</p>
                <p><b>Total:</b> Rs. ${order.total} | <b>Status:</b> ${order.status}</p>
                <button onclick="updateOrderStatus(${index}, 'Out for Delivery')" style="background:orange; color:white; border:none; padding:5px 10px; margin-top:5px; cursor:pointer;">Mark Out for Delivery</button>
                <button onclick="updateOrderStatus(${index}, 'Delivered')" style="background:green; color:white; border:none; padding:5px 10px; margin-top:5px; cursor:pointer;">Mark Delivered</button>
            </div>
        `;
    });
}

function updateOrderStatus(index, status) {
    orders[index].status = status;
    localStorage.setItem('mughees_orders', JSON.stringify(orders));
    renderAdminOrders();
    alert(`Order status updated to: ${status}`);
}