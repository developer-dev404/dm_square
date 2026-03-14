# DataNegotiator

DataNegotiator is a Node.js application designed to facilitate data negotiation between buyers and sellers through automated agents. This project implements a buyer agent, seller agent, broker agent, and a payment module, allowing for efficient and secure transactions.

## Project Structure

```
DataNegotiator
├── src
│   ├── index.js            # Entry point for the application
│   ├── agents
│   │   ├── buyerAgent.js   # Handles data requests from the CLI
│   │   ├── sellerAgent.js  # Evaluates incoming data requests and proposes prices
│   │   └── brokerAgent.js   # Negotiates final prices between buyer and seller
│   └── payment
│       └── paymentModule.js # Processes payments and logs transactions
├── package.json            # Configuration file for npm
└── README.md               # Documentation for the project
```

## Installation

To get started with DataNegotiator, clone the repository and install the necessary dependencies:

```bash
git clone <repository-url>
cd DataNegotiator
npm install
```

## Usage

To run the application, use the following command:

```bash
node src/index.js
```

You can provide data requests through the command line, and the buyer agent will initiate the negotiation process.

## Overview of Agents

- **Buyer Agent**: This agent requests data and waits for responses from the seller agent.
- **Seller Agent**: This agent evaluates incoming requests and proposes a price based on predefined logic.
- **Broker Agent**: This agent negotiates the final price between the buyer and seller agents.

## Payment Module

The payment module handles the processing of payments and logs transactions to the blockchain, ensuring secure and transparent transactions.

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.