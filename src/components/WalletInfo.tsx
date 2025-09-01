import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface WalletInfoProps {
  address: string;
  provider: ethers.providers.Web3Provider;
}

const WalletInfo: React.FC<WalletInfoProps> = ({ address, provider }) => {
  const [balance, setBalance] = useState<string>('');
  const [network, setNetwork] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    fetchWalletInfo();
  }, [address, provider]);

  const fetchWalletInfo = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // Get balance with timeout
      const balancePromise = provider.getBalance(address);
      const balanceTimeout = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Balance fetch timeout')), 10000)
      );
      
      const balanceWei = await Promise.race([balancePromise, balanceTimeout]);
      const balanceEth = ethers.utils.formatEther(balanceWei);
      setBalance(parseFloat(balanceEth).toFixed(4));

      // Get network with timeout
      const networkPromise = provider.getNetwork();
      const networkTimeout = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Network fetch timeout')), 10000)
      );
      
      const networkInfo = await Promise.race([networkPromise, networkTimeout]);
      setNetwork(networkInfo.name === 'unknown' ? `Chain ID: ${networkInfo.chainId}` : networkInfo.name);
      
      // Reset retry count on success
      setRetryCount(0);
    } catch (error: any) {
      console.error('Error fetching wallet info:', error);
      
      let errorMessage = 'Failed to fetch wallet information.';
      
      if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please check your internet connection.';
      } else if (error.code === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'Unable to fetch balance. Please try again.';
      } else if (error.message.includes('rate limit')) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      }
      
      setError(errorMessage);
      setBalance('Error');
      setNetwork('Error');
    } finally {
      setIsLoading(false);
    }
  };

  const retryFetch = () => {
    setRetryCount(prev => prev + 1);
    fetchWalletInfo();
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy address:', error);
      setError('Failed to copy address to clipboard.');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Wallet Information</h3>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Wallet Information</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Address:</span>
            <span className="font-mono text-sm text-gray-900">{formatAddress(address)}</span>
            <button
              onClick={copyAddress}
              className="text-blue-600 hover:text-blue-800 text-sm"
              title="Copy address"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              {retryCount < 3 && (
                <button
                  onClick={retryFetch}
                  className="text-red-600 hover:text-red-800 text-sm font-medium underline"
                >
                  Retry
                </button>
              )}
            </div>
            {retryCount >= 3 && (
              <p className="text-red-500 text-xs mt-1">
                Maximum retry attempts reached. Please refresh the page.
              </p>
            )}
          </div>
        )}

        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Balance:</span>
              <p className={`text-lg font-semibold ${balance === 'Error' ? 'text-red-600' : 'text-gray-900'}`}>
                {balance === 'Error' ? 'Error' : `${balance} ETH`}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Network:</span>
              <p className={`text-sm font-medium capitalize ${network === 'Error' ? 'text-red-600' : 'text-gray-900'}`}>
                {network === 'Error' ? 'Error' : network}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <button
            onClick={fetchWalletInfo}
            disabled={isLoading}
            className="w-full bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Refreshing...
              </>
            ) : (
              'Refresh'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WalletInfo;
