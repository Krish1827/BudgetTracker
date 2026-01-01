// --- DOM ELEMENTS ---
const views = document.querySelectorAll('.page-view');
const navBtns = document.querySelectorAll('.nav-btn');
const txForm = document.getElementById('tx-form');
const txList = document.getElementById('tx-list');
const balanceEl = document.getElementById('balance-val');
const incomeEl = document.getElementById('income-val');
const expenseEl = document.getElementById('expense-val');

// --- APP STATE ---
let transactions = JSON.parse(localStorage.getItem('vault_data')) || [];
let myChart = null;

// --- ROUTING LOGIC ---
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        
        // Update Nav UI
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update View
        views.forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${target}`).classList.add('active');
    });
});

// --- CORE FINANCIAL ENGINE ---
function updateFinancials() {
    const income = transactions.filter(t => t.category === 'Income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter(t => t.category !== 'Income').reduce((s, t) => s + t.amount, 0);
    const balance = income - expenses;

    balanceEl.innerText = `$${balance.toLocaleString()}`;
    incomeEl.innerText = `$${income.toLocaleString()}`;
    expenseEl.innerText = `$${expenses.toLocaleString()}`;
    
    renderList();
    updateChart();
    localStorage.setItem('vault_data', JSON.stringify(transactions));
}

txForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newTx = {
        id: Date.now(),
        desc: document.getElementById('tx-desc').value,
        amount: parseFloat(document.getElementById('tx-amount').value),
        category: document.getElementById('tx-category').value
    };
    transactions.unshift(newTx);
    txForm.reset();
    updateFinancials();
});

function renderList() {
    txList.innerHTML = transactions.map(t => `
        <li>
            <span>${t.desc} (${t.category})</span>
            <span style="color: ${t.category === 'Income' ? '#4ade80' : '#fb7185'}">
                ${t.category === 'Income' ? '+' : '-'}$${t.amount}
            </span>
        </li>
    `).join('');
}

// --- CHARTING ENGINE ---
function updateChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const categories = ['Food', 'Rent', 'Entertainment', 'Shopping'];
    const dataValues = categories.map(cat => 
        transactions.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0)
    );

    if (myChart) myChart.destroy();
    
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: dataValues,
                backgroundColor: ['#38bdf8', '#4ade80', '#fb7185', '#facc15'],
                hoverOffset: 20,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'bottom', labels: { color: 'white' } } }
        }
    });
}

// Initial Launch
updateFinancials();
document.getElementById('current-date').innerText = new Date().toLocaleDateString();