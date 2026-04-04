type WalletDialogProps = {
    isOpen: boolean;
    isConnecting: boolean;
    onClose: () => void;
    onWalletSelect: (wallet: 'lute' | 'pera' | 'exodus') => void;
};

const WalletDialog = ({
                          isOpen,
                          isConnecting,
                          onClose,
                          onWalletSelect
                      }: WalletDialogProps) => {
    if (!isOpen) return null;

    const wallets = [
        { id: 'lute' as const, name: 'Lute' },
        { id: 'pera' as const, name: 'Pera' },
        { id: 'exodus' as const, name: 'Exodus' },
    ];

    return (
        <div className="relative bg-neutral-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full mx-4 shadow-[0_0_40px_rgba(168,85,247,0.25)]">

            <h2 className="text-2xl font-bold text-white mb-6 text-center">
                Select Wallet
            </h2>

            <div className="space-y-4">

                {wallets.map((wallet) => (
                    <button
                        key={wallet.id}
                        onClick={() => {
                            if (!isConnecting) onWalletSelect(wallet.id);
                        }}
                        disabled={isConnecting}
                        className={`
                            w-full p-[2px] rounded-lg
                            bg-gray-700
                            transition
                            ${isConnecting
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:scale-[1.02]"
                        }
                        `}
                    >
                        <div className="
                            w-full px-6 py-4 rounded-lg
                            bg-neutral-950 text-white
                            font-semibold text-lg
                            flex justify-center items-center
                        ">
                            {wallet.name}
                        </div>
                    </button>
                ))}

                <button
                    onClick={onClose}
                    disabled={isConnecting}
                    className={`
                        w-full px-6 py-4 rounded-xl
                        bg-white/5 text-gray-300 border border-white/10 font-semibold transition
                        ${isConnecting
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-white/10"
                    }
                    `}
                >
                    Cancel
                </button>

            </div>
        </div>
    );
};

export default WalletDialog;