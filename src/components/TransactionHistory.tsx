import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasPrice: string;
  timestamp: string;
  blockNumber: string;
  confirmations: string;
  status: 'success' | 'pending' | 'failed';
}

interface TransactionHistoryProps {
  address: string;
  provider: ethers.providers.Web3Provider;
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ address, provider }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [apiKeyError, setApiKeyError] = useState(false);

  useEffect(() => {
    fetchTransactionHistory();
  }, [address, provider]);

  const fetchTransactionHistory = async () => {
    try {
      setIsLoading(true);
      setError('');
      setApiKeyError(false);

      // Get the current network to determine the correct Etherscan API
      const network = await provider.getNetwork();
      let apiUrl = '';

      // Determine API URL based on network
      switch (network.chainId) {
        case 1: // Mainnet
          apiUrl = 'https://api.etherscan.io/api';
          break;
        case 5: // Goerli
          apiUrl = 'https://api-goerli.etherscan.io/api';
          break;
        case 11155111: // Sepolia
          apiUrl = 'https://api-sepolia.etherscan.io/api';
          break;
        default:
          // For other networks, we'll use a fallback method
          await fetchTransactionsFromProvider();
          return;
      }

      // Check if API key is available
      const apiKey = import.meta.env.VITE_ETHERSCAN_API_KEY;
      if (!apiKey) {
        setApiKeyError(true);
        await fetchTransactionsFromProvider();
        return;
      }

      // Fetch transactions from Etherscan API with timeout
      const apiPromise = fetch(
        `${apiUrl}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=10&sort=desc&apikey=${apiKey}`
      );
      
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('API request timeout')), 15000)
      );

      const response = await Promise.race([apiPromise, timeoutPromise]);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (data.status === '1' && data.result) {
        const formattedTransactions = data.result.slice(0, 10).map((tx: any) => ({
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          value: ethers.utils.formatEther(tx.value),
          gas: tx.gas,
          gasPrice: ethers.utils.formatUnits(tx.gasPrice, 'gwei'),
          timestamp: new Date(parseInt(tx.timeStamp) * 1000).toLocaleString(),
          blockNumber: tx.blockNumber,
          confirmations: tx.confirmations,
          status: tx.isError === '0' ? 'success' : 'failed'
        }));

        setTransactions(formattedTransactions);
        setRetryCount(0);
      } else if (data.message && data.message.includes('rate limit')) {
        throw new Error('API rate limit exceeded. Please try again later.');
      } else {
        // Fallback to provider method if API fails
        await fetchTransactionsFromProvider();
      }
    } catch (error: any) {
      console.error('Error fetching transaction history:', error);
      
      let errorMessage = 'Failed to fetch transaction history.';
      
      if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please check your internet connection.';
      } else if (error.message.includes('rate limit')) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      } else if (error.message.includes('API request failed')) {
        errorMessage = 'Unable to reach the transaction service. Please try again.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      setError(errorMessage);
      // Fallback to provider method
      await fetchTransactionsFromProvider();
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactionsFromProvider = async () => {
    try {
      // Get the latest block number with timeout
      const blockPromise = provider.getBlockNumber();
      const blockTimeout = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Block fetch timeout')), 10000)
      );
      
      const latestBlock = await Promise.race([blockPromise, blockTimeout]);
      
      // Fetch transactions from recent blocks (this is a simplified approach)
      const transactions: Transaction[] = [];
      
      // Note: This is a basic implementation. In production, you'd want to use
      // a proper indexing service or database for transaction history
      for (let i = 0; i < 10 && i < 100; i++) {
        try {
          const block = await provider.getBlock(latestBlock - i);
          if (block && block.transactions) {
            for (const txHash of block.transactions) {
              if (transactions.length >= 10) break;
              
              try {
                const tx = await provider.getTransaction(txHash);
                if (tx && (tx.from?.toLowerCase() === address.toLowerCase() || 
                           tx.to?.toLowerCase() === address.toLowerCase())) {
                  
                  const receipt = await provider.getTransactionReceipt(txHash);
                  const block = await provider.getBlock(tx.blockNumber!);
                  
                  transactions.push({
                    hash: tx.hash,
                    from: tx.from || '',
                    to: tx.to || '',
                    value: ethers.utils.formatEther(tx.value),
                    gas: tx.gasLimit.toString(),
                    gasPrice: ethers.utils.formatUnits(tx.gasPrice || 0, 'gwei'),
                    timestamp: block?.timestamp ? new Date(block.timestamp * 1000).toLocaleString() : 'Unknown',
                    blockNumber: tx.blockNumber?.toString() || 'Pending',
                    confirmations: receipt ? (latestBlock - receipt.blockNumber + 1).toString() : '0',
                    status: receipt ? (receipt.status === 1 ? 'success' : 'failed') : 'pending'
                  });
                }
              } catch (err) {
                console.error('Error processing transaction:', err);
              }
            }
          }
        } catch (err) {
          console.error('Error processing block:', err);
        }
      }
      
      setTransactions(transactions);
    } catch (error: any) {
      console.error('Error in fallback transaction fetch:', error);
      setError('Unable to fetch transaction history. Please try again later.');
    }
  };

  const retryFetch = () => {
    setRetryCount(prev => prev + 1);
    fetchTransactionHistory();
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy:', error);
      setError('Failed to copy transaction hash to clipboard.');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h3>
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
        <button
          onClick={fetchTransactionHistory}
          disabled={isLoading}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium disabled:text-gray-400"
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* API Key Warning */}
      {apiKeyError && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-yellow-700 text-sm">
              Using fallback method. For better performance, add your Etherscan API key to .env file.
            </p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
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

      {transactions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No transactions found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hash
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  From/To
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gas
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Block
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.map((tx, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-3 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs text-gray-900">
                        {formatAddress(tx.hash)}
                      </span>
                      <button
                        onClick={() => copyToClipboard(tx.hash)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Copy hash"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap">
                    <div className="text-xs">
                      <div className="text-gray-900">
                        <span className="font-medium">From:</span> {formatAddress(tx.from)}
                      </div>
                      <div className="text-gray-600">
                        <span className="font-medium">To:</span> {formatAddress(tx.to)}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                    {parseFloat(tx.value).toFixed(6)} ETH
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      <div>Gas: {tx.gas}</div>
                      <div className="text-gray-600">{tx.gasPrice} Gwei</div>
                    </div>
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      <div>#{tx.blockNumber}</div>
                      <div className="text-gray-600 text-xs">{tx.timestamp}</div>
                    </div>
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(tx.status)}`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
