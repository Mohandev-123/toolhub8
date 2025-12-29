const { resolve } = require('path')
const { defineConfig } = require('vite')

module.exports = defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                mortgage: resolve(__dirname, 'mortgage-calculator.html'),
                crypto: resolve(__dirname, 'crypto-tax-calculator.html'),
                compound: resolve(__dirname, 'compound-interest.html'),
            },
        },
    },
})
