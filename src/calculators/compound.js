import Chart from 'chart.js/auto';

const inputs = {
    initial: document.getElementById('initialInvest'),
    monthly: document.getElementById('monthlyContrib'),
    rate: document.getElementById('interestRate'),
    years: document.getElementById('years'),
};

const display = {
    futureValue: document.getElementById('futureValue'),
    totalContrib: document.getElementById('totalContrib'),
    totalInterest: document.getElementById('totalInterest'),
};

let chartInstance = null;

function calculateCompound() {
    const P = parseFloat(inputs.initial.value) || 0;
    const PMT = parseFloat(inputs.monthly.value) || 0;
    const annualRate = parseFloat(inputs.rate.value) || 0;
    const r = annualRate / 100 / 12; // Monthly rate
    const t = parseFloat(inputs.years.value) || 0;
    const n = t * 12; // Total months

    // Arrays for chart
    let labels = [];
    let dataContrib = [];
    let dataInterest = [];
    let dataTotal = [];

    let currentBalance = P;
    let totalContributed = P;

    // Initial point
    labels.push(0);
    dataContrib.push(P);
    dataTotal.push(P);
    dataInterest.push(0);

    for (let i = 1; i <= n; i++) {
        // Interest for the month
        let interest = currentBalance * r;
        currentBalance += interest + PMT;
        totalContributed += PMT;

        // Record yearly data points
        if (i % 12 === 0) {
            labels.push(i / 12);
            dataContrib.push(totalContributed);
            dataTotal.push(currentBalance);
            dataInterest.push(currentBalance - totalContributed);
        }
    }

    // Update Display
    display.futureValue.textContent = formatCurrency(currentBalance);
    display.totalContrib.textContent = formatCurrency(totalContributed);
    display.totalInterest.textContent = formatCurrency(currentBalance - totalContributed);

    updateChart(labels, dataContrib, dataInterest);
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num);
}

function updateChart(labels, contrib, interest) {
    const ctx = document.getElementById('compoundChart').getContext('2d');

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Contributions',
                    data: contrib,
                    backgroundColor: '#94a3b8', // slate-400
                    stack: 'Stack 0',
                },
                {
                    label: 'Interest Earned',
                    data: interest,
                    backgroundColor: '#10b981', // emerald-500
                    stack: 'Stack 0',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index',
            },
            plugins: {
                legend: { display: true },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.dataset.label + ': ' + formatCurrency(context.raw);
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Years' },
                    stacked: true
                },
                y: {
                    beginAtZero: true,
                    stacked: true,
                    ticks: {
                        callback: function (value) {
                            return '$' + value / 1000 + 'k';
                        }
                    }
                }
            }
        }
    });
}

// Listeners
Object.values(inputs).forEach(input => {
    input.addEventListener('input', calculateCompound);
});

// Init
calculateCompound();
