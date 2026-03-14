const BuyerAgent = require('./agents/buyerAgent');

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.error('Please provide a data request. Example: node src/index.js "weather dataset 2024"');
    process.exit(1);
  }

  const requestString = args.join(' ');
  const buyer = new BuyerAgent();
  await buyer.runRequest(requestString);
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
