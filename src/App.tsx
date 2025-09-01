import { useState } from 'react';
import { ethers } from 'ethers';
import WalletConnect from './components/WalletConnect';
import WalletInfo from './components/WalletInfo';
import TransactionHistory from './components/TransactionHistory';

function App() {
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [walletProvider, setWalletProvider] = useState<ethers.providers.Web3Provider | null>(null);

  const handleWalletConnect = (address: string, provider: ethers.providers.Web3Provider) => {
    setWalletAddress(address);
    setWalletProvider(provider);
  };

  const handleWalletDisconnect = () => {
    setWalletAddress('');
    setWalletProvider(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Ethereum Wallet Connector
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect your Ethereum wallet to view your balance, network information, transaction history, and interact with the blockchain.
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Wallet Connection */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              Connect Your Wallet
            </h2>
            <WalletConnect 
              onWalletConnect={handleWalletConnect}
              onWalletDisconnect={handleWalletDisconnect}
            />
          </div>

          {/* Wallet Information and Transaction History */}
          {walletAddress && walletProvider && (
            <>
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
                  Wallet Details
                </h2>
                <WalletInfo 
                  address={walletAddress}
                  provider={walletProvider}
                />
              </div>

              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
                  Recent Transactions
                </h2>
                <TransactionHistory 
                  address={walletAddress}
                  provider={walletProvider}
                />
              </div>
            </>
          )}

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Connection</h3>
              <p className="text-gray-600 text-sm">
                Connect securely to MetaMask and other Web3 wallets
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Real-time Balance</h3>
              <p className="text-gray-600 text-sm">
                View your current ETH balance and network information
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Transaction History</h3>
              <p className="text-gray-600 text-sm">
                View your last 10 transactions with detailed information
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Built with React, TypeScript, TailwindCSS, and Ethers.js</p>
        </div>
      </div>
    </div>
  );
}

export default App;


