const { ethers } = require('ethers');

// Minimal ABI for the DataMarket contract
const contractAbi = [
  'function logPayment(address buyer, uint256 price, string calldata dataHash) external',
];

const RPC_URL = process.env.RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc';
const PRIVATE_KEY = process.env.PRIVATE_KEY || '';
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || '';

async function logTransaction({ buyer, price, dataHash, txHash }) {
  console.log('Logging transaction to the blockchain...');

  const invalidKey = !PRIVATE_KEY || !PRIVATE_KEY.startsWith('0x') || PRIVATE_KEY.length !== 66;
  if (invalidKey || !CONTRACT_ADDRESS) {
    console.warn(
      'Skipping on-chain logging: set a valid PRIVATE_KEY and CONTRACT_ADDRESS in environment variables to enable.'
    );
    console.log(
      `Mock log: buyer=${buyer} price=${price} dataHash=${dataHash} txHash=${txHash}`
    );
    return {
      success: true,
      chainTx: null,
      mocked: true,
    };
  }

  const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, contractAbi, wallet);

  try {
    const tx = await contract.logPayment(
      buyer,
      ethers.utils.parseUnits(price.toString(), 'ether'),
      dataHash
    );

    console.log(`Sent on-chain log tx: ${tx.hash}. Waiting for confirmation...`);
    await tx.wait(1);
    console.log('Transaction logged successfully.');

    return {
      success: true,
      chainTx: tx.hash,
      mocked: false,
    };
  } catch (err) {
    console.error('Failed to log transaction on chain:', err.message || err);
    return {
      success: false,
      chainTx: null,
      error: err,
    };
  }
}

module.exports = {
  logTransaction,
};
