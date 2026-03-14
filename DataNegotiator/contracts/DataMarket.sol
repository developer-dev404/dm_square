// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DataMarket {
    event PaymentLogged(address indexed buyer, uint256 price, string dataHash);

    /// @notice Log a data purchase transaction.
    /// @param buyer The buyer address.
    /// @param price The price paid (in wei).
    /// @param dataHash A reference to the delivered data.
    function logPayment(address buyer, uint256 price, string calldata dataHash) external {
        emit PaymentLogged(buyer, price, dataHash);
    }
}
