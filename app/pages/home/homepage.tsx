import { useState } from 'react';
import { useNavigate } from 'react-router';
import WalletDialog from '../../components/WalletDialog';
import { connectLuteWallet, connectPeraWallet } from '../../utils/walletService';
import DotGrid from '../../components/DotGrid';

const Index = () => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const navigate = useNavigate();

    const openWalletConnect = () => {
        setIsDialogOpen(true);
        setErrorMessage(null);
    };

    const handleWalletSelect = async (wallet: 'lute' | 'exodus' | 'pera') => {
        if (wallet === 'lute') {
            try {
                setIsConnecting(true);
                setErrorMessage(null);

                const address = await connectLuteWallet();
                console.log('Connected to Lute Wallet:', address);

                setIsDialogOpen(false);
                navigate('/dashboard');
            } catch (error: any) {
                console.error('Lute connection error:', error);

                if (error.message?.includes('User cancelled')) {
                    setErrorMessage('Connection cancelled by user');
                } else if (error.message?.includes('Lute')) {
                    setErrorMessage('Please install Lute wallet extension to continue');
                } else {
                    setErrorMessage(error.message || 'Failed to connect to Lute Wallet');
                }
            } finally {
                setIsConnecting(false);
            }
        } else if (wallet === 'pera') {
            try {
                setIsConnecting(true);
                setErrorMessage(null);

                const address = await connectPeraWallet();
                console.log('Connected to Pera Wallet:', address);

                setIsDialogOpen(false);
                navigate('/dashboard');
            } catch (error: any) {
                console.error('Pera connection error:', error);

                if (error.message?.includes('User cancelled')) {
                    setErrorMessage('Connection cancelled by user');
                } else if (error.message?.includes('Pera')) {
                    setErrorMessage('Please install Pera Wallet extension or mobile app to continue');
                } else {
                    setErrorMessage(error.message || 'Failed to connect to Pera Wallet');
                }
            } finally {
                setIsConnecting(false);
            }
        } else if (wallet === 'exodus') {
            setErrorMessage('Exodus wallet will be supported in a future update!');
            setIsDialogOpen(false);
        }
    };

    return (
        <div className="relative h-screen bg-gray-900 overflow-hidden">

            {/* Background DotGrid (non-interactive) */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <DotGrid
                    dotSize={5}
                    gap={15}
                    baseColor="#271E37"
                    activeColor="#5227FF"
                    proximity={120}
                    shockRadius={250}
                    shockStrength={5}
                    resistance={750}
                    returnDuration={1.5}
                />
            </div>

            {/* Centered content */}
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">

                {/* Premium Button */}
                <div className="p-[2px] rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 shadow-[0_0_40px_rgba(168,85,247,0.6)] hover:shadow-[0_0_70px_rgba(168,85,247,0.9)] transition-shadow duration-300">
                    <button
                        onClick={openWalletConnect}
                        disabled={isConnecting}
                        className={`
                            group relative flex items-center gap-3
                            px-16 py-6 rounded-full
                            text-lg font-semibold text-white
                            bg-neutral-950
                            overflow-hidden
                            transition-all duration-300
                            ${isConnecting
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:gap-5 hover:scale-[1.05] active:scale-95"
                        }
                        `}
                    >
                        <span className="relative z-10">
                            {isConnecting ? "Connecting..." : "Get Started"}
                        </span>

                        {!isConnecting && (
                            <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>
                        )}
                    </button>
                </div>

                {/* Error */}
                {errorMessage && (
                    <div className="mt-4 p-4 bg-red-900 border border-red-600 text-red-200 rounded-lg max-w-md text-center">
                        {errorMessage}
                    </div>
                )}
            </div>

            {/* Wallet Connect */}
            {isDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <WalletDialog
                        isOpen={isDialogOpen}
                        onClose={() => setIsDialogOpen(false)}
                        onWalletSelect={handleWalletSelect}
                    />
                </div>
            )}
        </div>
    );
};

export default Index;