import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface WalletConnectProps {
  onWalletConnect: (address: string, provider: ethers.providers.Web3Provider) => void;
  onWalletDisconnect: () => void;
}

const WalletConnect: React.FC<WalletConnectProps> = ({ onWalletConnect, onWalletDisconnect }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [networkError, setNetworkError] = useState('');

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          await handleWalletConnection(accounts[0]);
        }
      } catch (err: any) {
        console.error('Error checking wallet connection:', err);
        setError('Failed to check existing wallet connection. Please try connecting again.');
      }
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    setIsConnecting(true);
    setError('');
    setNetworkError('');

    try {
      // First, check if we can connect to the wallet
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        await handleWalletConnection(accounts[0]);
      } else {
        setError('No accounts found. Please unlock your wallet and try again.');
      }
    } catch (err: any) {
      console.error('Error connecting wallet:', err);
      
      // Handle specific error codes
      switch (err.code) {
        case 4001:
          setError('Connection rejected. Please approve the connection request in your wallet.');
          break;
        case 4900:
          setError('Wallet is locked. Please unlock your wallet and try again.');
          break;
        case 4901:
          setError('Wallet is not connected to the correct network. Please switch networks.');
          break;
        case -32002:
          setError('Request already pending. Please check your wallet for a pending connection request.');
          break;
        default:
          setError('Failed to connect wallet. Please check your wallet and try again.');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleWalletConnection = async (address: string) => {
    try {
      if (!window.ethereum) {
        throw new Error('Ethereum provider not found');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      
      // Test the provider connection
      try {
        await provider.getNetwork();
      } catch (networkErr) {
        console.error('Network connection error:', networkErr);
        setNetworkError('Unable to connect to the Ethereum network. Please check your internet connection.');
        return;
      }

      setWalletAddress(address);
      setIsConnected(true);
      onWalletConnect(address, provider);
    } catch (err: any) {
      console.error('Error setting up provider:', err);
      setError('Failed to setup wallet provider. Please try refreshing the page.');
    }
  };

  const disconnectWallet = () => {
    setWalletAddress('');
    setIsConnected(false);
    setError('');
    setNetworkError('');
    onWalletDisconnect();
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const retryConnection = () => {
    setError('');
    setNetworkError('');
    connectWallet();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {!isConnected ? (
        <div className="text-center">
          <button
            onClick={connectWallet}
            disabled={isConnecting}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center w-full"
          >
            {isConnecting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Connecting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
                Connect Wallet
              </>
            )}
          </button>
          
          {/* Error Messages */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              <button
                onClick={retryConnection}
                className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium underline"
              >
                Try Again
              </button>
            </div>
          )}

          {networkError && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <p className="text-yellow-700 text-sm">{networkError}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-green-800">Wallet Connected</p>
                <p className="text-xs text-green-600 font-mono">{formatAddress(walletAddress)}</p>
              </div>
            </div>
            <button
              onClick={disconnectWallet}
              className="text-green-600 hover:text-green-800 text-sm font-medium"
            >
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
