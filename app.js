// Firebase + App data (wrapped from index.js)
// This file remains a classic script (not a module) and handles
// all UI logic and localStorage. Firebase bootstrap and syncing
// are done from index.js.

// Data Storage
let books = [];
let customers = [];
let orders = [];

// Initialize with sample data
function initData() {
    // Sample Books
    books = [
        { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", isbn: "978-0-7432-7356-5", price: 12.99, stock: 45 },
        { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", isbn: "978-0-06-112008-4", price: 14.99, stock: 32 },
        { id: 3, title: "1984", author: "George Orwell", genre: "Science Fiction", isbn: "978-0-452-28423-4", price: 13.99, stock: 8 },
        { id: 4, title: "Pride and Prejudice", author: "Jane Austen", genre: "Romance", isbn: "978-0-14-143951-8", price: 11.99, stock: 5 },
        { id: 5, title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Fiction", isbn: "978-0-316-76948-0", price: 10.99, stock: 67 },
        { id: 6, title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", isbn: "978-0-547-92822-7", price: 15.99, stock: 23 },
        { id: 7, title: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fantasy", isbn: "978-0-544-00014-9", price: 19.99, stock: 3 },
        { id: 8, title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", genre: "Fantasy", isbn: "978-0-7475-3269-6", price: 16.99, stock: 34 }
    ];

    // Sample Customers
    customers = [
        { id: 1, name: "John Smith", email: "john@example.com", phone: "555-0101", orders: 5, totalSpent: 450.50 },
        { id: 2, name: "Sarah Johnson", email: "sarah@example.com", phone: "555-0102", orders: 8, totalSpent: 789.25 },
        { id: 3, name: "Michael Brown", email: "michael@example.com", phone: "555-0103", orders: 3, totalSpent: 320.00 },
        { id: 4, name: "Emily Davis", email: "emily@example.com", phone: "555-0104", orders: 12, totalSpent: 1250.75 }
    ];

    // Sample Orders
    orders = [
        { id: 1, customerId: 3, customerName: "Michael Brown", date: "2026-01-17", total: 179.98, status: "completed", items: [
            { bookId: 1, title: "The Great Gatsby", quantity: 2, price: 12.99 },
            { bookId: 5, title: "The Catcher in the Rye", quantity: 1, price: 10.99 }
        ]},
        { id: 2, customerId: 2, customerName: "Sarah Johnson", date: "2026-01-16", total: 299.99, status: "pending", items: [
            { bookId: 6, title: "The Hobbit", quantity: 2, price: 15.99 },
            { bookId: 7, title: "The Lord of the Rings", quantity: 1, price: 19.99 }
        ]},
        { id: 3, customerId: 1, customerName: "John Smith", date: "2026-01-15", total: 129.97, status: "completed", items: [
            { bookId: 2, title: "To Kill a Mockingbird", quantity: 1, price: 14.99 },
            { bookId: 3, title: "1984", quantity: 1, price: 13.99 }
        ]}
    ];

    // Save to localStorage
    saveData();
    renderAll();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('customers', JSON.stringify(customers));
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Load data from localStorage
function loadData() {
    const savedBooks = localStorage.getItem('books');
    const savedCustomers = localStorage.getItem('customers');
    const savedOrders = localStorage.getItem('orders');

    if (savedBooks) books = JSON.parse(savedBooks);
    if (savedCustomers) customers = JSON.parse(savedCustomers);
    if (savedOrders) orders = JSON.parse(savedOrders);

    if (books.length === 0 && customers.length === 0 && orders.length === 0) {
        initData();
    } else {
        renderAll();
    }
}

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        const page = item.getAttribute('data-page');
        switchPage(page);
        
        // Update active state
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
    });
});

function switchPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`${pageName}-page`).classList.add('active');
}

// Render Functions
function renderAll() {
    renderDashboard();
    renderBooks();
    renderSales();
    renderCustomers();
}

function renderDashboard() {
    // Calculate metrics
    const totalRevenue = orders
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.total, 0);
    
    const totalBooks = books.length;
    const lowStockBooks = books.filter(b => b.stock < 10).length;
    const totalCustomers = customers.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;

    // Update metrics
    document.getElementById('total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('total-books').textContent = totalBooks;
    document.getElementById('low-stock-count').textContent = `${lowStockBooks} low stock items`;
    document.getElementById('total-customers').textContent = totalCustomers;
    document.getElementById('total-orders').textContent = totalOrders;
    document.getElementById('pending-orders').textContent = `${pendingOrders} pending orders`;

    // Render recent orders
    const recentOrdersList = document.getElementById('recent-orders-list');
    recentOrdersList.innerHTML = '';
    
    const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
    recentOrders.forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        orderItem.innerHTML = `
            <div class="order-info">
                <h4>${order.customerName}</h4>
                <p>${order.date}</p>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span class="order-amount">$${order.total.toFixed(2)}</span>
                <span class="status-badge ${order.status}">${order.status}</span>
            </div>
        `;
        recentOrdersList.appendChild(orderItem);
    });

    // Render low stock alerts
    const lowStockList = document.getElementById('low-stock-list');
    lowStockList.innerHTML = '';
    
    const lowStock = books.filter(b => b.stock < 10).sort((a, b) => a.stock - b.stock).slice(0, 3);
    if (lowStock.length === 0) {
        lowStockList.innerHTML = '<div class="empty-state"><p>No low stock items</p></div>';
    } else {
        lowStock.forEach(book => {
            const stockItem = document.createElement('div');
            stockItem.className = 'stock-item';
            const stockClass = book.stock < 5 ? 'low' : '';
            stockItem.innerHTML = `
                <div class="stock-info">
                    <h4>${book.title}</h4>
                    <p class="stock-category">${book.genre}</p>
                </div>
                <span class="stock-badge ${stockClass}">${book.stock} left</span>
            `;
            lowStockList.appendChild(stockItem);
        });
    }
}

function renderBooks() {
    const tbody = document.getElementById('books-table-body');
    tbody.innerHTML = '';

    if (books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>No books in inventory</p></td></tr>';
        return;
    }

    books.forEach(book => {
        const row = document.createElement('tr');
        const stockClass = book.stock < 10 ? 'low' : '';
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.genre}</td>
            <td>${book.isbn}</td>
            <td>$${book.price.toFixed(2)}</td>
            <td><span class="stock-badge-table ${stockClass}">${book.stock}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="editBook(${book.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteBook(${book.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function renderSales() {
    // Update sales metrics
    const totalRevenue = orders
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.total, 0);
    
    const pendingRevenue = orders
        .filter(o => o.status === 'pending')
        .reduce((sum, o) => sum + o.total, 0);

    document.getElementById('sales-total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('sales-pending-revenue').textContent = `$${pendingRevenue.toFixed(2)}`;
    document.getElementById('sales-total-orders').textContent = orders.length;

    // Render orders table
    const tbody = document.getElementById('orders-table-body');
    tbody.innerHTML = '';

    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><p>No orders yet</p></td></tr>';
        return;
    }

    const filteredOrders = getFilteredOrders();
    filteredOrders.forEach(order => {
        const row = document.createElement('tr');
        const statusClass = order.status === 'pending' ? 'pending' : '';
        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.customerName}</td>
            <td>${order.date}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <select class="status-select ${statusClass}" onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>pending</option>
                    <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>completed</option>
                </select>
            </td>
            <td>
                <button class="action-btn" onclick="viewOrderDetails(${order.id})" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function renderCustomers() {
    // Update customer metrics
    const totalCustomers = customers.length;
    const customerValue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
    const totalOrdersCount = orders.length;
    const avgOrderValue = totalOrdersCount > 0 ? customerValue / totalOrdersCount : 0;

    document.getElementById('customers-total').textContent = totalCustomers;
    document.getElementById('customers-value').textContent = `$${customerValue.toFixed(2)}`;
    document.getElementById('customers-avg-order').textContent = `$${avgOrderValue.toFixed(2)}`;

    // Render customers table
    const tbody = document.getElementById('customers-table-body');
    tbody.innerHTML = '';

    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><p>No customers yet</p></td></tr>';
        return;
    }

    const filteredCustomers = getFilteredCustomers();
    filteredCustomers.forEach(customer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.name}</td>
            <td>
                <div class="contact-info">
                    <span><i class="fas fa-envelope"></i> ${customer.email}</span>
                    <span><i class="fas fa-phone"></i> ${customer.phone}</span>
                </div>
            </td>
            <td>${customer.orders}</td>
            <td>$${customer.totalSpent.toFixed(2)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="editCustomer(${customer.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteCustomer(${customer.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Book Management
function openAddBookModal() {
    document.getElementById('add-book-modal').classList.add('active');
    // Clear form
    document.getElementById('book-title').value = '';
    document.getElementById('book-author').value = '';
    document.getElementById('book-genre').value = '';
    document.getElementById('book-isbn').value = '';
    document.getElementById('book-price').value = '';
    document.getElementById('book-stock').value = '';
}

function closeAddBookModal() {
    document.getElementById('add-book-modal').classList.remove('active');
}

function saveBook() {
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();
    const genre = document.getElementById('book-genre').value;
    const isbn = document.getElementById('book-isbn').value.trim();
    const price = parseFloat(document.getElementById('book-price').value);
    const stock = parseInt(document.getElementById('book-stock').value);

    if (!title || !author || !genre || !isbn || isNaN(price) || isNaN(stock)) {
        alert('Please fill in all fields correctly');
        return;
    }

    const newBook = {
        id: books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1,
        title,
        author,
        genre,
        isbn,
        price,
        stock
    };

    books.push(newBook);
    saveData();
    renderAll();
    closeAddBookModal();
}

function editBook(id) {
    const book = books.find(b => b.id === id);
    if (!book) return;

    document.getElementById('edit-book-id').value = id;
    document.getElementById('edit-book-title').value = book.title;
    document.getElementById('edit-book-author').value = book.author;
    document.getElementById('edit-book-genre').value = book.genre;
    document.getElementById('edit-book-isbn').value = book.isbn;
    document.getElementById('edit-book-price').value = book.price;
    document.getElementById('edit-book-stock').value = book.stock;

    document.getElementById('edit-book-modal').classList.add('active');
}

function closeEditBookModal() {
    document.getElementById('edit-book-modal').classList.remove('active');
}

function updateBook() {
    const id = parseInt(document.getElementById('edit-book-id').value);
    const title = document.getElementById('edit-book-title').value.trim();
    const author = document.getElementById('edit-book-author').value.trim();
    const genre = document.getElementById('edit-book-genre').value;
    const isbn = document.getElementById('edit-book-isbn').value.trim();
    const price = parseFloat(document.getElementById('edit-book-price').value);
    const stock = parseInt(document.getElementById('edit-book-stock').value);

    if (!title || !author || !genre || !isbn || isNaN(price) || isNaN(stock)) {
        alert('Please fill in all fields correctly');
        return;
    }

    const bookIndex = books.findIndex(b => b.id === id);
    if (bookIndex !== -1) {
        books[bookIndex] = { id, title, author, genre, isbn, price, stock };
        saveData();
        renderAll();
        closeEditBookModal();
    }
}

function deleteBook(id) {
    if (confirm('Are you sure you want to delete this book?')) {
        books = books.filter(b => b.id !== id);
        saveData();
        renderAll();
    }
}

// Customer Management
function openAddCustomerModal() {
    document.getElementById('add-customer-modal').classList.add('active');
    document.getElementById('customer-name').value = '';
    document.getElementById('customer-email').value = '';
    document.getElementById('customer-phone').value = '';
}

function closeAddCustomerModal() {
    document.getElementById('add-customer-modal').classList.remove('active');
}

function saveCustomer() {
    const name = document.getElementById('customer-name').value.trim();
    const email = document.getElementById('customer-email').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();

    if (!name || !email || !phone) {
        alert('Please fill in all fields');
        return;
    }

    const newCustomer = {
        id: customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1,
        name,
        email,
        phone,
        orders: 0,
        totalSpent: 0
    };

    customers.push(newCustomer);
    saveData();
    renderAll();
    closeAddCustomerModal();
}

function editCustomer(id) {
    const customer = customers.find(c => c.id === id);
    if (!customer) return;

    document.getElementById('edit-customer-id').value = id;
    document.getElementById('edit-customer-name').value = customer.name;
    document.getElementById('edit-customer-email').value = customer.email;
    document.getElementById('edit-customer-phone').value = customer.phone;

    document.getElementById('edit-customer-modal').classList.add('active');
}

function closeEditCustomerModal() {
    document.getElementById('edit-customer-modal').classList.remove('active');
}

function updateCustomer() {
    const id = parseInt(document.getElementById('edit-customer-id').value);
    const name = document.getElementById('edit-customer-name').value.trim();
    const email = document.getElementById('edit-customer-email').value.trim();
    const phone = document.getElementById('edit-customer-phone').value.trim();

    if (!name || !email || !phone) {
        alert('Please fill in all fields');
        return;
    }

    const customerIndex = customers.findIndex(c => c.id === id);
    if (customerIndex !== -1) {
        const existingCustomer = customers[customerIndex];
        customers[customerIndex] = {
            ...existingCustomer,
            name,
            email,
            phone
        };
        saveData();
        renderAll();
        closeEditCustomerModal();
    }
}

function deleteCustomer(id) {
    if (confirm('Are you sure you want to delete this customer? This will also delete their orders.')) {
        customers = customers.filter(c => c.id !== id);
        orders = orders.filter(o => o.customerId !== id);
        saveData();
        renderAll();
    }
}

// Search and Filter
function filterBooks() {
    const searchTerm = document.getElementById('book-search').value.toLowerCase();
    const tbody = document.getElementById('books-table-body');
    const rows = tbody.querySelectorAll('tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function filterCustomers() {
    const searchTerm = document.getElementById('customer-search').value.toLowerCase();
    const tbody = document.getElementById('customers-table-body');
    const rows = tbody.querySelectorAll('tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function getFilteredCustomers() {
    const searchTerm = document.getElementById('customer-search')?.value.toLowerCase() || '';
    if (!searchTerm) return customers;
    return customers.filter(c => 
        c.name.toLowerCase().includes(searchTerm) ||
        c.email.toLowerCase().includes(searchTerm) ||
        c.phone.includes(searchTerm)
    );
}

function filterOrders() {
    renderSales();
}

function getFilteredOrders() {
    const filter = document.getElementById('order-filter')?.value || 'all';
    if (filter === 'all') return orders;
    return orders.filter(o => o.status === filter);
}

function updateOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        saveData();
        renderAll();
    }
}

function viewOrderDetails(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        const itemsList = order.items.map(item => 
            `- ${item.title} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
        ).join('\n');
        alert(`Order #${order.id}\nCustomer: ${order.customerName}\nDate: ${order.date}\nStatus: ${order.status}\nTotal: $${order.total.toFixed(2)}\n\nItems:\n${itemsList}`);
    }
}

// Close modals when clicking outside
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Initialize app is controlled from index.js (after Firebase login)
// Expose loadData globally so index.js can call it when appropriate.
window.loadData = loadData;
