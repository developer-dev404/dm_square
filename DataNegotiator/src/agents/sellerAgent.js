const groq = require('../ai/groqClient');

function parsePrice(text) {
    if (!text) return null;
    const match = text.match(/([0-9]+(?:\.[0-9]+)?)/);
    if (!match) return null;
    return parseFloat(match[1]);
}

function fallbackPrice(request) {
    const normalized = String(request).toLowerCase();
    let price = 0.002;

    if (normalized.includes('urgent')) {
        price += 0.001;
    }
    if (normalized.includes('bulk')) {
        price -= 0.0005;
    }

    const variance = (Math.random() - 0.5) * 0.0004;
    price = Math.max(0.0001, price + variance);
    return parseFloat(price.toFixed(6));
}

class SellerAgent {
    async evaluateRequest(request) {
        console.log(`Seller Agent evaluating request using Groq (${groq.MODEL})...`);

        const prompt = `You are a data seller AI. Estimate a fair price in AVAX for providing the requested dataset.\n\nRequest: "${request}"\n\nReply with a numeric price in AVAX (for example 0.002) and a brief reasoning.`;
        const groqResponse = await groq.generateText(prompt);

        let price = parsePrice(groqResponse);
        let reasoning = groqResponse;

        if (price === null || Number.isNaN(price)) {
            reasoning = groqResponse
                ? `Could not parse Groq output, falling back to deterministic pricing. Groq said: ${groqResponse}`
                : 'Groq unavailable; using fallback pricing.';
            price = fallbackPrice(request);
        }

        console.log(`\nSeller price proposal: ${price.toFixed(6)} AVAX\n`);

        return {
            price,
            reasoning,
        };
    }
}

module.exports = SellerAgent;
