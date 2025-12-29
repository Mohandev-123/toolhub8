function calculateTax() {
    const buyPrice = parseFloat(document.getElementById('buyPrice').value) || 0;
    const sellPrice = parseFloat(document.getElementById('sellPrice').value) || 0;
    const quantity = parseFloat(document.getElementById('quantity').value) || 0;
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;

    const totalCost = buyPrice * quantity;
    const totalRevenue = sellPrice * quantity;

    let grossProfit = totalRevenue - totalCost;

    // Calculate Tax
    let taxAmount = 0;
    if (grossProfit > 0) {
        taxAmount = grossProfit * (taxRate / 100);
    } else {
        // Loss
        taxAmount = 0;
    }

    const netProfit = grossProfit - taxAmount;

    // Update UI
    const elNet = document.getElementById('netProfit');
    const elGain = document.getElementById('totalGain');
    const elTax = document.getElementById('estTax');
    const barTax = document.getElementById('barTax');
    const barProfit = document.getElementById('barProfit');

    elGain.textContent = formatCurrency(grossProfit);
    elTax.textContent = formatCurrency(taxAmount);
    elNet.textContent = formatCurrency(netProfit);

    // Color Logic
    if (grossProfit >= 0) {
        elGain.classList.remove('text-red-500');
        elGain.classList.add('text-green-600');
        elNet.classList.remove('text-red-500');
        elNet.classList.add('text-slate-900');
    } else {
        elGain.classList.add('text-red-500');
        elGain.classList.remove('text-green-600');
        elNet.classList.add('text-red-500');
        elNet.classList.remove('text-slate-900');
    }

    // Bar Chart Logic
    if (grossProfit > 0) {
        const total = grossProfit; // base for percentage
        // Visual proportions
        const taxPercent = (taxAmount / total) * 100;
        const profitPercent = (netProfit / total) * 100;

        barTax.style.width = `${taxPercent}%`;
        barProfit.style.width = `${profitPercent}%`;
    } else {
        barTax.style.width = '0%';
        barProfit.style.width = '0%';
    }
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

// Listeners
const inputs = ['buyPrice', 'sellPrice', 'quantity', 'taxRate'];
inputs.forEach(id => {
    document.getElementById(id).addEventListener('input', calculateTax);
});

// Duration listener (could auto-update rate)
document.getElementById('duration').addEventListener('change', (e) => {
    const rateInput = document.getElementById('taxRate');
    if (e.target.value === 'long') {
        rateInput.value = 15; // default long term estimate
    } else {
        rateInput.value = 25; // default short term estimate
    }
    calculateTax();
});

// Init
calculateTax();
