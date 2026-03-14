require('dotenv').config();

const SellerAgent = require('./sellerAgent');
const BrokerAgent = require('./brokerAgent');
const payment = require('../payment/paymentModule');
const blockchainLogger = require('../payment/blockchainLogger');

class BuyerAgent {
    constructor() {
        // Budget in AVAX (for demo purposes)
        this.budget = 0.005;
        this.buyerAddress = '0xBuyerAddress00000000000000000000000000';
        this.sellerAddress = '0xSellerAddress00000000000000000000000000';
    }

    async runRequest(requestString) {
        console.log(`Buyer Agent requesting dataset: ${requestString}\n`);

        const seller = new SellerAgent();
        const broker = new BrokerAgent();

        const sellerResult = await seller.evaluateRequest(requestString);
        const sellerPrice = sellerResult.price;

        const brokerResult = await broker.negotiatePrice(sellerPrice, this.budget);
        const finalPrice = brokerResult.finalPrice;

        console.log('Sending AVAX payment...');
        const paymentResult = await payment.processMicroPayment(finalPrice, {
            from: this.buyerAddress,
            to: this.sellerAddress,
        });

        if (!paymentResult.success) {
            console.error('Payment failed. Aborting transaction.');
            process.exit(1);
        }

        console.log('\nPayment successful.\n');
        console.log('Logging transaction on Avalanche blockchain...');

        const dataHash = payment.generateDataHash(requestString);
        await blockchainLogger.logTransaction({
            buyer: this.buyerAddress,
            price: finalPrice,
            dataHash,
            txHash: paymentResult.txHash,
        });

        console.log(`\nData hash delivered: ${dataHash}`);

        return {
            buyerRequest: requestString,
            sellerPrice,
            finalPrice,
            reasoning: {
                seller: sellerResult.reasoning,
                broker: brokerResult.reasoning,
            },
        };
    }
}

async function runCli() {
    const args = process.argv.slice(2);
    if (args.length < 1) {
        console.error('Please provide a data request. Example: node buyerAgent.js "weather dataset 2024"');
        process.exit(1);
    }

    const requestString = args.join(' ');
    const buyer = new BuyerAgent();
    await buyer.runRequest(requestString);
}

if (require.main === module) {
    runCli();
}

module.exports = BuyerAgent;
