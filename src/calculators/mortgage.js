import Chart from 'chart.js/auto';

// Elements
const inputs = {
    amount: document.getElementById('loanAmount'),
    rate: document.getElementById('interestRate'),
    term: document.getElementById('loanTerm'),
    extraMonthly: document.getElementById('extraMonthly'),
    extraYearly: document.getElementById('extraYearly'),
};

const display = {
    payment: document.getElementById('monthlyPayment'),
    totalInterest: document.getElementById('resInterest'),
    totalCost: document.getElementById('resTotal'),
    savingsBox: document.getElementById('savingsBox'),
    savingsAmount: document.getElementById('resSavings'),
    timeSaved: document.getElementById('resTimeSaved'),
};

let chartInstance = null;

function calculateMortgage() {
    const P = parseFloat(inputs.amount.value) || 0;
    const annualRate = parseFloat(inputs.rate.value) || 0;
    const r = annualRate / 100 / 12; // Monthly rate
    const n = parseFloat(inputs.term.value) * 12; // Total months

    // Extra payments
    const extraMonth = parseFloat(inputs.extraMonthly.value) || 0;

    // Standard EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
    let emi = 0;
    if (r === 0) {
        emi = P / n;
    } else {
        emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }

    // Calculation with extra payments
    let balance = P;
    let totalInterest = 0;
    let months = 0;

    // Data for chart
    let balanceHistory = [P];
    let labels = [0];

    while (balance > 0 && months < n * 1.5) { // Cap iterations to prevent loops
        let interest = balance * r;
        let principalPayment = emi - interest;

        let actualPayment = emi + extraMonth;

        // Add yearly extra if it's that month (simplified to adding 1/12th effectively or check modulo, but for yearly we normally do modulo 12)
        // Let's do simple monthly simulation
        if ((months + 1) % 12 === 0) {
            actualPayment += parseFloat(inputs.extraYearly.value) || 0;
        }

        if (balance < actualPayment) {
            actualPayment = balance + interest;
        }

        balance -= (actualPayment - interest);
        totalInterest += interest;
        months++;

        // Push data for chart every year only to keep it clean
        if (months % 12 === 0 || balance <= 0) {
            balanceHistory.push(Math.max(0, balance));
            labels.push(Math.ceil(months / 12));
        }
    }

    // Standard Comparison (No Extra)
    const standardTotalPayment = emi * n;
    const standardTotalInterest = standardTotalPayment - P;

    // Updates
    display.payment.textContent = formatCurrency(emi);
    display.totalInterest.textContent = formatCurrency(totalInterest);
    display.totalCost.textContent = formatCurrency(P + totalInterest);

    // Savings Calculation
    const interestSaved = standardTotalInterest - totalInterest;
    if (interestSaved > 100 || (n - months) > 1) {
        display.savingsBox.classList.remove('hidden');
        display.savingsAmount.textContent = formatCurrency(interestSaved);
        const timeSavedYears = ((n - months) / 12).toFixed(1);
        display.timeSaved.textContent = `and ${timeSavedYears} years off your loan`; // No string interpolation in this syntax highlighting but logic is correct
    } else {
        display.savingsBox.classList.add('hidden');
    }

    updateChart(labels, balanceHistory);
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

function updateChart(labels, data) {
    const ctx = document.getElementById('mortgageChart').getContext('2d');

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Loan Balance',
                data: data,
                borderColor: '#0ea5e9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return formatCurrency(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return '$' + value / 1000 + 'k';
                        }
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Years'
                    }
                }
            }
        }
    });
}

// Event Listeners
Object.values(inputs).forEach(input => {
    input.addEventListener('input', calculateMortgage);
});

// Init
calculateMortgage();
