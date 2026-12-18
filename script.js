const expenseForm = document.getElementById("expenseForm");
const titleInput = document.getElementById("titleInput");
const amountInput = document.getElementById("amountInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");
const expenseTableBody = document.getElementById("expenseTableBody");
const emptyTableMsg = document.getElementById("emptyTableMsg");
const totalSpent = document.getElementById("totalSpent");

const budgetForm = document.getElementById("budgetForm");
const budgetInput = document.getElementById("budgetInput");
const resetBudgetBtn = document.getElementById("resetBudgetBtn");
const budgetDisplay = document.getElementById("budgetDisplay");
const remainingDisplay = document.getElementById("remainingDisplay");
const budgetStatus = document.getElementById("budgetStatus");
const budgetPercent = document.getElementById("budgetPercent");
const budgetBar = document.getElementById("budgetBar");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const filterMonth = document.getElementById("filterMonth");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

const categoryChartCanvas = document.getElementById("categoryChart");
const emptyChartMsg = document.getElementById("emptyChartMsg");
const exportBtn = document.getElementById("exportBtn");

const CATEGORY_COLORS = {
    Food: "#ff6384",
    Transport: "#36a2eb",
    Study: "#ffce56",
    Bills: "#9966ff",
    Entertainment: "#4bc0c0",
    Other: "#ff9f40"
};

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let budget = parseFloat(localStorage.getItem("monthlyBudget")) || 0;
let categoryChartInstance = null;

function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function saveBudget() {
    localStorage.setItem("monthlyBudget", String(budget));
}

function setDefaultDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    dateInput.value = `${y}-${m}-${d}`;
}

function getTotalSpent() {
    return expenses.reduce((sum, item) => sum + item.amount, 0);
}

function getFilteredExpenses() {
    const query = searchInput.value.trim().toLowerCase();
    const category = filterCategory.value;
    const month = filterMonth.value;

    return expenses
        .filter((item) => {
            const matchesTitle = item.title.toLowerCase().includes(query);
            const matchesCategory = !category || item.category === category;
            const matchesMonth = !month || item.date.startsWith(month);
            return matchesTitle && matchesCategory && matchesMonth;
        })
        .sort((a, b) => {
            if (b.date !== a.date) {
                return b.date.localeCompare(a.date);
            }
            return b.id - a.id;
        });
}

function updateSummary() {
    const total = getTotalSpent();
    totalSpent.textContent = `${total.toFixed(2)} EGP`;
    budgetDisplay.textContent = `${budget.toFixed(2)} EGP`;

    if (budget <= 0) {
        remainingDisplay.textContent = "0.00 EGP";
        remainingDisplay.className = "fw-bold text-secondary mb-1";
        budgetStatus.textContent = "Not Set";
        budgetStatus.className = "badge bg-secondary";
        budgetPercent.textContent = "0%";
        budgetBar.style.width = "0%";
        budgetBar.className = "progress-bar bg-secondary";
        budgetBar.setAttribute("aria-valuenow", "0");
        return;
    }

    const roundedRemaining = Math.round((budget - total) * 100) / 100;
    const displayRemaining = roundedRemaining === 0 ? 0 : roundedRemaining;
    remainingDisplay.textContent = `${displayRemaining.toFixed(2)} EGP`;
    remainingDisplay.className = displayRemaining < 0 ? "fw-bold text-danger mb-1" : "fw-bold text-success mb-1";

    const rawPercent = (total / budget) * 100;
    const barWidth = Math.min(rawPercent, 100);
    budgetPercent.textContent = `${rawPercent.toFixed(0)}%`;
    budgetBar.style.width = `${barWidth}%`;
    budgetBar.setAttribute("aria-valuenow", String(Math.round(barWidth)));

    if (displayRemaining < 0) {
        budgetStatus.textContent = "Over Budget";
        budgetStatus.className = "badge bg-danger";
        budgetBar.className = "progress-bar bg-danger";
    } else if (displayRemaining === 0) {
        budgetStatus.textContent = "Limit Reached";
        budgetStatus.className = "badge bg-danger";
        budgetBar.className = "progress-bar bg-danger";
    } else if (rawPercent >= 75) {
        budgetStatus.textContent = "Near Limit";
        budgetStatus.className = "badge bg-warning text-dark";
        budgetBar.className = "progress-bar bg-warning";
    } else {
        budgetStatus.textContent = "On Track";
        budgetStatus.className = "badge bg-success";
        budgetBar.className = "progress-bar bg-success";
    }
}

function updateChart(list) {
    if (typeof Chart === "undefined") {
        categoryChartCanvas.style.display = "none";
        emptyChartMsg.textContent = "Chart could not load. Check your internet connection.";
        emptyChartMsg.style.display = "block";
        return;
    }

    if (list.length === 0) {
        if (categoryChartInstance) {
            categoryChartInstance.destroy();
            categoryChartInstance = null;
        }
        categoryChartCanvas.style.display = "none";
        emptyChartMsg.textContent = expenses.length === 0
            ? "Add an expense to see the chart."
            : "No matching expenses for chart.";
        emptyChartMsg.style.display = "block";
        return;
    }

    categoryChartCanvas.style.display = "block";
    emptyChartMsg.style.display = "none";

    const totalsByCategory = {};
    list.forEach((item) => {
        totalsByCategory[item.category] = (totalsByCategory[item.category] || 0) + item.amount;
    });

    const labels = Object.keys(totalsByCategory);
    const data = labels.map((label) => Number(totalsByCategory[label].toFixed(2)));
    const colors = labels.map((label) => CATEGORY_COLORS[label] || "#6c757d");

    if (categoryChartInstance) {
        categoryChartInstance.data.labels = labels;
        categoryChartInstance.data.datasets[0].data = data;
        categoryChartInstance.data.datasets[0].backgroundColor = colors;
        categoryChartInstance.update();
        return;
    }

    categoryChartInstance = new Chart(categoryChartCanvas.getContext("2d"), {
        type: "doughnut",
        data: {
            labels,
            datasets: [
                {
                    data,
                    backgroundColor: colors,
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function renderExpenses() {
    const filteredExpenses = getFilteredExpenses();
    expenseTableBody.innerHTML = "";

    if (filteredExpenses.length === 0) {
        emptyTableMsg.textContent = expenses.length === 0 ? "No expenses yet." : "No matching expenses found.";
        emptyTableMsg.style.display = "block";
    } else {
        emptyTableMsg.style.display = "none";

        filteredExpenses.forEach((item) => {
            const tr = document.createElement("tr");

            const titleTd = document.createElement("td");
            titleTd.textContent = item.title;

            const categoryTd = document.createElement("td");
            const badge = document.createElement("span");
            badge.className = "badge bg-secondary";
            badge.textContent = item.category;
            categoryTd.appendChild(badge);

            const dateTd = document.createElement("td");
            dateTd.textContent = item.date;

            const amountTd = document.createElement("td");
            amountTd.className = "text-end fw-semibold";
            amountTd.textContent = `${item.amount.toFixed(2)} EGP`;

            const actionTd = document.createElement("td");
            actionTd.className = "text-center";
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "btn btn-outline-danger btn-sm";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => deleteExpense(item.id));
            actionTd.appendChild(deleteBtn);

            tr.append(titleTd, categoryTd, dateTd, amountTd, actionTd);
            expenseTableBody.appendChild(tr);
        });
    }

    updateSummary();
    updateChart(filteredExpenses);
}

function deleteExpense(id) {
    expenses = expenses.filter((item) => item.id !== id);
    saveExpenses();
    renderExpenses();
}

function exportToCSV() {
    if (expenses.length === 0) {
        alert("No expenses to export.");
        return;
    }

    const escapeCSV = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const sortedExpenses = [...expenses].sort((a, b) => {
        if (b.date !== a.date) {
            return b.date.localeCompare(a.date);
        }
        return b.id - a.id;
    });

    const rows = [
        ["Title", "Category", "Date", "Amount (EGP)"].map(escapeCSV).join(",")
    ];

    sortedExpenses.forEach((item) => {
        rows.push([
            escapeCSV(item.title),
            escapeCSV(item.category),
            escapeCSV(item.date),
            escapeCSV(item.amount.toFixed(2))
        ].join(","));
    });

    const csvContent = "\uFEFF" + rows.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expenses.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

budgetForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const value = parseFloat(budgetInput.value);
    if (isNaN(value) || value <= 0) {
        return;
    }

    budget = value;
    saveBudget();
    updateSummary();
    budgetForm.reset();
});

resetBudgetBtn.addEventListener("click", () => {
    budget = 0;
    saveBudget();
    updateSummary();
    budgetForm.reset();
});

expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!title || isNaN(amount) || amount <= 0 || !date) {
        return;
    }

    const expense = {
        id: Date.now(),
        title,
        amount,
        category,
        date
    };

    expenses.push(expense);
    saveExpenses();
    renderExpenses();

    expenseForm.reset();
    setDefaultDate();
    titleInput.focus();
});

searchInput.addEventListener("input", renderExpenses);
filterCategory.addEventListener("change", renderExpenses);
filterMonth.addEventListener("change", renderExpenses);

clearFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    filterCategory.value = "";
    filterMonth.value = "";
    renderExpenses();
});

exportBtn.addEventListener("click", exportToCSV);

setDefaultDate();
renderExpenses();