const API = "http://localhost:5000/accounts";

// CREATE ACCOUNT
async function createAccount() {
    const name    = document.getElementById("name").value;
    const email   = document.getElementById("email").value;
    const balance = document.getElementById("balance").value;

    if (!name || !email || !balance) {
        showToast("Please fill all fields", "error");
        return;
    }

    const response = await fetch(`${API}/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, balance })
    });

    const data = await response.json();
    showToast(data.message, "success");
    getAccounts();

    // CLEAR INPUTS
    document.getElementById("name").value    = "";
    document.getElementById("email").value   = "";
    document.getElementById("balance").value = "";
}

// LOAD ALL ACCOUNTS
async function getAccounts() {
    const response = await fetch(API);
    const data     = await response.json();

    const countEl = document.getElementById("accounts-count");
    if (countEl) {
        countEl.textContent = data.length
            ? `${data.length} account${data.length > 1 ? "s" : ""} found`
            : "";
    }

    if (data.length === 0) {
        document.getElementById("accounts").innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🏦</div>
                <p>No accounts yet. Create one above to get started.</p>
            </div>
        `;
        return;
    }

    let output = "";

    data.forEach(account => {
        output += `
        <div class="account-card">
            <h3>${account.name}</h3>
            <p>📧 ${account.email}</p>

            <div class="balance">₹${Number(account.balance).toLocaleString('en-IN')}</div>

            <div class="action-section">

                <div class="action-row">
                    <input type="number" id="deposit-${account.id}" placeholder="Deposit amount">
                    <button class="deposit-btn" onclick="depositMoney(${account.id})">
                        ↑ Deposit
                    </button>
                </div>

                <div class="action-row">
                    <input type="number" id="withdraw-${account.id}" placeholder="Withdraw amount">
                    <button class="withdraw-btn" onclick="withdrawMoney(${account.id})">
                        ↓ Withdraw
                    </button>
                </div>

                <button class="transaction-btn" onclick="loadTransactions(${account.id})">
                    🕒 View Transactions
                </button>

            </div>

            <div class="transaction-history" id="transactions-${account.id}"></div>
        </div>
        `;
    });

    document.getElementById("accounts").innerHTML = output;
}

// DEPOSIT MONEY
async function depositMoney(id) {
    const amount = document.getElementById(`deposit-${id}`).value;

    if (!amount) {
        showToast("Enter deposit amount", "error");
        return;
    }

    const response = await fetch(`${API}/deposit/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount })
    });

    const data = await response.json();
    showToast(data.message, "success");
    getAccounts();
}

// WITHDRAW MONEY
async function withdrawMoney(id) {
    const amount = document.getElementById(`withdraw-${id}`).value;

    if (!amount) {
        showToast("Enter withdraw amount", "error");
        return;
    }

    const response = await fetch(`${API}/withdraw/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount })
    });

    const data = await response.json();
    showToast(data.message, "success");
    getAccounts();
}

// LOAD TRANSACTION HISTORY
async function loadTransactions(id) {
    const response = await fetch(`${API}/transactions/${id}`);
    const data     = await response.json();

    let output = `<h4>Transaction History</h4>`;

    if (data.length === 0) {
        output += `<p>No transactions found.</p>`;
    } else {
        data.forEach(transaction => {
            const isDebit = transaction.type?.toLowerCase().includes("withdraw");
            output += `
                <p>
                    ${isDebit ? "🔴" : "🟢"} <strong>${transaction.type}</strong><br>
                    ₹${Number(transaction.amount).toLocaleString('en-IN')}<br>
                    🕒 ${new Date(transaction.created_at).toLocaleString()}
                </p>
            `;
        });
    }

    document.getElementById(`transactions-${id}`).innerHTML = output;
}

// ─── TOAST NOTIFICATION ──────────────────────────────
function showToast(message, type = "success") {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.style.cssText = `
        position: fixed;
        bottom: 32px;
        right: 32px;
        z-index: 9999;
        padding: 14px 22px;
        border-radius: 12px;
        font-family: 'DM Sans', sans-serif;
        font-size: 14px;
        font-weight: 500;
        color: ${type === "error" ? "#fff" : "#052a20"};
        background: ${type === "error"
            ? "linear-gradient(135deg,#ff5e8a,#ff3355)"
            : "linear-gradient(135deg,#00b09b,#00ffc8)"};
        box-shadow: 0 8px 28px rgba(0,0,0,0.4);
        animation: toastIn 0.3s ease both;
        pointer-events: none;
    `;
    toast.textContent = message;

    const style = document.createElement("style");
    style.textContent = `
        @keyframes toastIn {
            from { opacity: 0; transform: translateY(12px); }
            to   { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

// AUTO LOAD ACCOUNTS ON START
getAccounts();