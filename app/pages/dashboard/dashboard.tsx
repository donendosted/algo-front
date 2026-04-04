import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getWalletData, clearWalletData, disconnectPeraWallet } from '../../utils/walletService';

const Dashboard = () => {
    const [walletAddress, setWalletAddress] = useState<string>('');
    const [walletType, setWalletType] = useState<'lute' | 'pera' | 'exodus' | null>(null);
    const [copied, setCopied] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Check if wallet is connected
        const walletData = getWalletData();
        
        if (!walletData) {
            // No wallet connected, redirect to home
            navigate('/');
            return;
        }
        
        setWalletAddress(walletData.address);
        setWalletType(walletData.walletType);
    }, [navigate]);

    const handleCopyAddress = async () => {
        try {
            // Guard check for SSR compatibility
            if (typeof navigator !== 'undefined' && navigator.clipboard) {
                await navigator.clipboard.writeText(walletAddress);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } else {
                console.warn('Clipboard API not available');
            }
        } catch (error) {
            console.error('Failed to copy address:', error);
        }
    };

    const handleDisconnect = async () => {
        // Disconnect from Pera Wallet if it's the connected wallet
        if (walletType === 'pera') {
            await disconnectPeraWallet();
        }
        
        // Clear wallet data from localStorage
        clearWalletData();
        navigate('/');
    };

    const truncateAddress = (addr: string) => {
        if (!addr) return '';
        return `${addr.slice(0, 8)}...${addr.slice(-8)}`;
    };

    if (!walletAddress) {
        return null; // Will redirect
    }

    return (
        <div className="h-screen flex flex-col items-center justify-center bg-gray-900 p-4">
            <div className="bg-gray-800 rounded-lg p-8 max-w-2xl w-full shadow-xl">
                <h1 className="text-3xl font-bold text-yellow-200 mb-8 text-center">
                    Dashboard
                </h1>

                <div className="space-y-6">
                    {/* Wallet Address Section */}
                    <div className="bg-gray-700 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-lg font-semibold text-gray-300">
                                Connected Wallet
                            </h2>
                            {walletType && (
                                <span className="px-3 py-1 bg-yellow-200 text-amber-800 text-xs font-bold rounded-full uppercase">
                                    {walletType}
                                </span>
                            )}
                        </div>
                        
                        {/* Full Address (hidden on small screens) */}
                        <div className="hidden md:block">
                            <div className="flex items-center gap-3 bg-gray-900 p-4 rounded-lg">
                                <code className="text-yellow-200 text-sm flex-1 break-all">
                                    {walletAddress}
                                </code>
                                <button
                                    onClick={handleCopyAddress}
                                    className="px-4 py-2 bg-yellow-200 text-amber-800 rounded-lg hover:bg-yellow-300 transition-colors font-semibold whitespace-nowrap"
                                >
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                            </div>
                        </div>

                        {/* Truncated Address (visible on small screens) */}
                        <div className="md:hidden">
                            <div className="flex items-center gap-3 bg-gray-900 p-4 rounded-lg">
                                <code className="text-yellow-200 text-sm flex-1">
                                    {truncateAddress(walletAddress)}
                                </code>
                                <button
                                    onClick={handleCopyAddress}
                                    className="px-4 py-2 bg-yellow-200 text-amber-800 rounded-lg hover:bg-yellow-300 transition-colors font-semibold"
                                >
                                    {copied ? '✓' : 'Copy'}
                                </button>
                            </div>
                        </div>

                        <p className="text-gray-400 text-sm mt-3">
                            Connected to Algorand TestNet
                        </p>
                    </div>

                    {/* Disconnect Button */}
                    <button
                        onClick={handleDisconnect}
                        className="w-full p-4 border-2 border-red-600 bg-red-900 text-red-200 rounded-lg hover:bg-red-800 hover:border-red-500 transition-colors font-semibold"
                    >
                        Disconnect Wallet
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
