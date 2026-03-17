// ==========================================
// 1. THEME & MOBILE MENU LOGIC
// ==========================================
const themeToggle = document.querySelector('#theme-toggle');
const body = document.body;
const icon = themeToggle.querySelector('i');

themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    if (body.classList.contains('light-mode')) {
        icon.classList.replace('fa-moon', 'fa-sun');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
    }
    if(spendingChart) updateChart(); 
});

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const sidebar = document.getElementById('sidebar');

mobileMenuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
window.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && e.target !== mobileMenuBtn && !mobileMenuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    }
});

// ==========================================
// 2. MODAL & TOAST LOGIC
// ==========================================
const modal = document.getElementById('transaction-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');

openModalBtn.addEventListener('click', () => modal.classList.add('active'));
closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));
window.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
});

function showToast(message, isError = false) {
    const toast = $('#toast');
    $('#toast-message').text(message);
    if(isError) {
        toast.addClass('toast-error');
        toast.find('i').removeClass('fa-check-circle').addClass('fa-trash-alt');
    } else {
        toast.removeClass('toast-error');
        toast.find('i').removeClass('fa-trash-alt').addClass('fa-check-circle');
    }
    toast.addClass('show');
    setTimeout(() => toast.removeClass('show'), 3000);
}

// ==========================================
// 3. AUTHENTICATION LOGIC (NEW!)
// ==========================================
const API_BASE_URL = 'http://localhost:5000/api';
// Try to grab the token and name from local storage if they exist
let token = localStorage.getItem('token');
let userName = localStorage.getItem('userName');

const authOverlay = document.getElementById('auth-overlay');
const dashboardContainer = document.getElementById('dashboard-container');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authBtnText = document.getElementById('auth-btn-text');
const authToggleText = document.getElementById('auth-toggle-text');
const authToggleLink = document.getElementById('auth-toggle-link');
const nameGroup = document.getElementById('name-group');
const welcomeMessage = document.getElementById('welcome-message');
const logoutBtn = document.getElementById('logout-btn');

let isLoginMode = true;

// Toggle between Login and Register views
authToggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    
    if (isLoginMode) {
        authTitle.innerText = 'Login';
        authBtnText.innerText = 'Login';
        authToggleText.innerText = "Don't have an account?";
        authToggleLink.innerText = 'Sign up';
        nameGroup.style.display = 'none';
    } else {
        authTitle.innerText = 'Create Account';
        authBtnText.innerText = 'Sign Up';
        authToggleText.innerText = 'Already have an account?';
        authToggleLink.innerText = 'Login';
        nameGroup.style.display = 'block';
    }
});

// Handle Form Submission for Login/Register
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const name = document.getElementById('auth-name').value;
    
    // Decide which URL to talk to based on the mode
    const endpoint = isLoginMode ? '/users/login' : '/users/register';
    const payload = isLoginMode ? { email, password } : { name, email, password };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // SUCCESS! Save the VIP wristband (Token) to Local Storage
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.name);
            token = data.token;
            userName = data.name;
            
            showToast(isLoginMode ? "Logged in successfully!" : "Account created!");
            authForm.reset();
            checkAuth(); // This hides the login screen and loads the dashboard
        } else {
            showToast(data.message || "Authentication failed", true);
        }
    } catch (error) {
        console.error("Auth error:", error);
        showToast("Server error. Is the backend running?", true);
    }
});

// Handle Logout
logoutBtn.addEventListener('click', () => {
    // Shred the VIP wristband!
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    token = null;
    transactions = []; 
    updateUI();
    checkAuth(); // This brings the login screen back up
    showToast("Logged out successfully");
});

// Check if user is logged in
function checkAuth() {
    if (token) {
        // Logged in: Hide overlay, show dashboard, set name, fetch data
        authOverlay.classList.remove('active');
        dashboardContainer.style.display = 'flex';
        welcomeMessage.innerText = `Welcome, ${userName}!`;
        getTransactions(); 
    } else {
        // Not logged in: Show overlay, hide dashboard
        authOverlay.classList.add('active');
        dashboardContainer.style.display = 'none';
    }
}

// ==========================================
// 4. API INTEGRATION (UPDATED WITH TOKEN SECURITY)
// ==========================================
let transactions = [];

const transactionList = document.querySelector('.transaction-list');
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expenses');

async function getTransactions() {
    try {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
            // NEW: Show our VIP wristband to the Security Guard!
            headers: {
                'Authorization': `Bearer ${token}` 
            }
        });
        const json = await response.json();
        
        if (json.success) {
            transactions = json.data;
            updateUI();
        } else {
            // If the backend rejects our token (e.g. it expired), log us out automatically
            if(json.message === 'Not authorized, token failed') {
                logoutBtn.click();
            }
        }
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

async function removeTransaction(id, buttonElement) {
    try {
        await fetch(`${API_BASE_URL}/transactions/${id}`, {
            method: 'DELETE',
            // NEW: Show wristband to delete!
            headers: {
                'Authorization': `Bearer ${token}` 
            }
        });

        const transactionDiv = $(buttonElement).closest('.transaction-item');
        transactionDiv.fadeOut(400, function() {
            transactions = transactions.filter(transaction => transaction._id !== id);
            updateUI();
            showToast("Transaction deleted successfully", true);
        });
    } catch (error) {
        console.error("Error deleting data:", error);
        showToast("Error deleting transaction", true);
    }
}

// ==========================================
// 5. CHART.JS LOGIC
// ==========================================
const ctx = document.getElementById('spendingChart').getContext('2d');
let spendingChart;

function updateChart() {
    const categoryTotals = { 'Food': 0, 'Rent': 0, 'Travel': 0, 'Entertainment': 0, 'Other': 0 };
    let hasExpenses = false;

    transactions.forEach(t => {
        if (t.type === 'expense') {
            hasExpenses = true;
            if (categoryTotals[t.category] !== undefined) {
                categoryTotals[t.category] += t.amount;
            } else {
                categoryTotals['Other'] += t.amount;
            }
        }
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    if (spendingChart) spendingChart.destroy();

    if (hasExpenses) {
        spendingChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#1abc9c'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: body.classList.contains('light-mode') ? '#1e293b' : '#94a3b8' }
                    }
                }
            }
        });
    }
}

// ==========================================
// 6. UPDATE UI LOGIC
// ==========================================
function updateUI() {
    transactionList.innerHTML = '';
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(transaction => {
        if (transaction.type === 'income') {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }

        const element = document.createElement('div');
        element.classList.add('transaction-item');

        const isExpense = transaction.type === 'expense';
        const iconClass = isExpense ? 'expense-icon' : 'income-icon';
        const icon = isExpense ? 'fa-shopping-cart' : 'fa-money-bill-wave';
        const sign = isExpense ? '-' : '+';
        const amountClass = isExpense ? 'expense-amount' : 'income-amount';
        const subtitle = transaction.category ? `${transaction.category} • ` : '';

        element.innerHTML = `
            <div class="transaction-info">
                <div class="icon-box ${iconClass}"><i class="fas ${icon}"></i></div>
                <div>
                    <h4>${transaction.title}</h4>
                    <p>${subtitle}${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</p>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 15px;">
                <div class="transaction-amount ${amountClass}">${sign} ₹${transaction.amount.toFixed(2)}</div>
                <button class="delete-btn" onclick="removeTransaction('${transaction._id}', this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        transactionList.appendChild(element);
    });

    const balance = totalIncome - totalExpense;
    balanceEl.innerText = `₹${balance.toFixed(2)}`;
    incomeEl.innerText = `+ ₹${totalIncome.toFixed(2)}`;
    expenseEl.innerText = `- ₹${totalExpense.toFixed(2)}`;

    updateChart();
}

// ==========================================
// 7. FORM SUBMISSION LOGIC (POST TO MONGODB)
// ==========================================
const transactionForm = document.getElementById('transaction-form');

transactionForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;

    const newTransaction = { title, amount, type, category };

    try {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
            method: 'POST',
            // NEW: Show wristband to save!
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newTransaction)
        });

        const json = await response.json();

        if (json.success) {
            transactions.push(json.data);
            updateUI();
            showToast("Transaction saved to Database!");
            transactionForm.reset();
            modal.classList.remove('active');
        } else {
            showToast(json.error || "Error saving transaction", true);
        }
    } catch (error) {
        console.error("Error saving data:", error);
        showToast("Error saving transaction", true);
    }
});

// INITIALIZE APP: Check if we are logged in or not!
checkAuth();