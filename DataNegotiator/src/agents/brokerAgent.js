const groq = require('../ai/groqClient');

function parsePrice(text) {
    if (!text) return null;
    const match = text.match(/([0-9]+(?:\.[0-9]+)?)/);
    if (!match) return null;
    return parseFloat(match[1]);
}

class BrokerAgent {
    async negotiatePrice(sellerPrice, buyerBudget) {
        console.log(`Broker negotiating using Groq (${groq.MODEL})...`);

        const prompt = `You are an AI broker negotiating between buyer and seller agents. The seller proposes ${sellerPrice.toFixed(6)} AVAX, and the buyer's budget is ${buyerBudget.toFixed(6)} AVAX. Propose a fair compromise price in AVAX and briefly explain your reasoning.`;
        const groqResponse = await groq.generateText(prompt);

        let finalPrice = parsePrice(groqResponse);
        let reasoning = groqResponse;

        if (finalPrice === null || Number.isNaN(finalPrice)) {
            reasoning = groqResponse
                ? `Could not parse Groq output, falling back to midpoint pricing. Groq said: ${groqResponse}`
                : 'Groq unavailable; using fallback negotiation.';

            const midpoint = (sellerPrice + buyerBudget) / 2;
            finalPrice = Math.min(midpoint, buyerBudget);
        }

        finalPrice = Math.max(0, parseFloat(finalPrice.toFixed(6)));
        console.log(`\nFinal agreed price: ${finalPrice.toFixed(6)} AVAX\n`);

        return {
            finalPrice,
            reasoning,
        };
    }
}

module.exports = BrokerAgent;
