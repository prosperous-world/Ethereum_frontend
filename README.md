# Ethereum Wallet Connector

A modern React application that allows users to connect their Ethereum wallets, view balances, and explore transaction history. Built with TypeScript, TailwindCSS, and Ethers.js for a seamless Web3 experience.

## 🚀 Features

- **Wallet Connection**: Connect to MetaMask and other Web3 wallets
- **Real-time Balance**: View current ETH balance and network information
- **Transaction History**: Browse your last 10 transactions with detailed information
- **Responsive Design**: Modern, mobile-friendly interface built with TailwindCSS
- **Error Handling**: Comprehensive error handling with retry mechanisms
- **TypeScript**: Full type safety throughout the application
- **Network Support**: Works with Ethereum mainnet, Goerli, Sepolia, and other networks

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** (v8 or higher)
- **MetaMask** browser extension (or any Web3 wallet)
- **Git** (for cloning the repository)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Ethereum_test
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration (Optional)

For enhanced transaction history functionality, create a `.env` file in the root directory:

```bash
# Create .env file
touch .env
```

Add your Etherscan API key to the `.env` file:

```env
VITE_ETHERSCAN_API_KEY=your_etherscan_api_key_here
```

**Note**: The application works without an API key but will use a fallback method for transaction history.

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the next available port).

### 5. Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 🏗️ Project Structure

```
Ethereum_test/
├── src/
│   ├── components/
│   │   ├── WalletConnect.tsx      # Wallet connection component
│   │   ├── WalletInfo.tsx         # Wallet balance and info display
│   │   └── TransactionHistory.tsx  # Transaction history table
│   ├── types/
│   │   ├── global.d.ts            # Global TypeScript declarations
│   │   └── vite-env.d.ts          # Vite environment types
│   ├── App.tsx                    # Main application component
│   ├── main.tsx                   # Application entry point
│   └── index.css                  # Global styles and TailwindCSS
├── public/
├── index.html                     # HTML template
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript configuration
├── vite.config.ts                 # Vite build configuration
├── tailwind.config.js             # TailwindCSS configuration
├── postcss.config.js              # PostCSS configuration
└── README.md                      # This file
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run typecheck` - Run TypeScript type checking

## 🎯 How It Works

### Wallet Connection
1. Click "Connect Wallet" button
2. Approve the connection request in your wallet
3. View your wallet address and connection status

### Balance Display
- Automatically fetches current ETH balance
- Shows network information (mainnet, testnet, etc.)
- Includes refresh functionality for real-time updates

### Transaction History
- Fetches last 10 transactions using Etherscan API (if available)
- Falls back to direct blockchain queries if API is unavailable
- Displays transaction details including hash, value, gas, and status

## 🤔 Assumptions & Decisions

### Technical Decisions
- **Ethers.js v5**: Chose v5 for better compatibility and stability
- **Vite**: Selected for fast development and optimized builds
- **TailwindCSS**: Used for rapid UI development and consistent styling
- **TypeScript**: Implemented for type safety and better developer experience

### Architecture Decisions
- **Component-based**: Modular components for reusability and maintainability
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Fallback Mechanisms**: Multiple data sources for reliability
- **Responsive Design**: Mobile-first approach for accessibility

### API Decisions
- **Etherscan API**: Primary source for transaction history
- **Provider Fallback**: Direct blockchain queries when API is unavailable
- **Timeout Handling**: 10-15 second timeouts to prevent hanging requests

## ⚠️ Known Issues & Limitations

### Current Limitations
1. **Transaction History**: Limited to last 10 transactions for performance
2. **API Rate Limits**: Etherscan API has rate limits (5 calls/second for free tier)
3. **Network Support**: Optimized for Ethereum mainnet and major testnets
4. **Wallet Support**: Primarily tested with MetaMask

### Known Issues
1. **Network Switching**: May require page refresh when switching networks
2. **Large Transaction Lists**: Performance may degrade with many transactions
3. **API Key Dependency**: Some features require Etherscan API key for optimal performance

### Browser Compatibility
- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Mobile Browsers**: Responsive design, but wallet connection may vary

## 🔒 Security Considerations

- **No Private Keys**: Application never accesses private keys
- **Read-only Operations**: Only reads wallet data, no write operations
- **Client-side Only**: All operations happen in the browser
- **API Key Security**: Environment variables for sensitive data

## 🚀 Future Enhancements

- [ ] Support for multiple token balances (ERC-20)
- [ ] Transaction filtering and search
- [ ] Export transaction history
- [ ] Dark mode support
- [ ] Multi-wallet support (WalletConnect, etc.)
- [ ] Real-time transaction notifications
- [ ] Gas price estimation
- [ ] Network switching without page refresh

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**Wallet Connection Fails**
- Ensure MetaMask is installed and unlocked
- Check if you're on the correct network
- Try refreshing the page

**Transaction History Not Loading**
- Check your internet connection
- Verify Etherscan API key if using one
- Try refreshing the page

**Build Errors**
- Ensure Node.js version is 16 or higher
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript configuration

**Network Issues**
- Ensure you're connected to the internet
- Check if the Ethereum network is accessible
- Try switching networks in your wallet

## 📞 Support

For issues and questions:
- Check the troubleshooting section above
- Review the known issues
- Create an issue in the repository

---

**Built with ❤️ using React, TypeScript, TailwindCSS, and Ethers.js**
