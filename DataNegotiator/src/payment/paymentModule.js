require('dotenv').config();
const { ethers } = require('ethers');

const RPC_URL = process.env.RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc';
const PRIVATE_KEY = process.env.PRIVATE_KEY || '';
const SELLER_ADDRESS = process.env.SELLER_ADDRESS || '';

exports.processMicroPayment = async function(amount, { from, to } = {}) {
    console.log(`Sending ${amount.toFixed(6)} AVAX to ${SELLER_ADDRESS || to}...`);

if (!RPC_URL || !SELLER_ADDRESS) {
    const error = new Error(
      'Missing RPC_URL or SELLER_ADDRESS in environment. Cannot send payment.'
    );
    console.error(error.message);
    return { success: false, error };
  }

  // If the private key is missing or invalid, run in mock mode (dry run)
  const invalidKey = !PRIVATE_KEY || !PRIVATE_KEY.startsWith('0x') || PRIVATE_KEY.length !== 66;
  if (invalidKey) {
    console.warn(
      'Invalid or missing PRIVATE_KEY. Running in mock payment mode (no real transaction will be sent).'
    );

    const fakeTxHash = `0x${Math.random().toString(16).slice(2, 18).padEnd(64, '0')}`;
    console.log(`Mock transaction hash: ${fakeTxHash}`);
    return {
      success: true,
      amount,
      from: '0xMOCK_BUYER',
      to: SELLER_ADDRESS,
      txHash: fakeTxHash,
      mocked: true,
    };
    }

    try {
        const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

        const tx = await wallet.sendTransaction({
            to: SELLER_ADDRESS,
            value: ethers.utils.parseEther(amount.toString()),
        });

        console.log(`Transaction sent: ${tx.hash}. Waiting for confirmation...`);
        await tx.wait(1);
        console.log('Payment confirmed.');

        return {
            success: true,
            amount,
            from: wallet.address,
            to: SELLER_ADDRESS,
            txHash: tx.hash,
        };
    } catch (err) {
        console.error('Payment failed:', err.message || err);
        return {
            success: false,
            error: err,
        };
    }
};

exports.generateDataHash = function(requestString) {
    const seed = `${Date.now()}-${requestString}`;
    const hash = Buffer.from(seed).toString('base64').replace(/=/g, '').slice(0, 12);
    return `Qm${hash}`;
};
