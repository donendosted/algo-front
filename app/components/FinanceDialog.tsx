import { useEffect, useState } from "react";
import algosdk from "algosdk";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "../../app/components/ui/dialog";

type Props = {
    openInvest: boolean;
    setOpenInvest: (v: boolean) => void;
    openBorrow: boolean;
    setOpenBorrow: (v: boolean) => void;
    walletAddress: string;
};

const algodClient = new algosdk.Algodv2(
    "",
    "https://testnet-api.algonode.cloud",
    ""
);

const FinanceDialog = ({
                           openInvest,
                           setOpenInvest,
                           openBorrow,
                           setOpenBorrow,
                           walletAddress,
                       }: Props) => {

    const [balance, setBalance] = useState<number>(0);

    // INVEST STATE
    const [depositAmount, setDepositAmount] = useState("");
    const [isDepositMode, setIsDepositMode] = useState(false);

    // BORROW STATE
    const [borrowAmount, setBorrowAmount] = useState("");
    const [collateralAddress, setCollateralAddress] = useState("");
    const [hasCollateral, setHasCollateral] = useState<null | boolean>(null);

    // ================= BALANCE =================
    useEffect(() => {
        if (!walletAddress) return;

        const fetchBalance = async () => {
            try {
                const accountInfo = await algodClient.accountInformation(walletAddress).do();
                setBalance(Number(accountInfo.amount) / 1e6);
            } catch (err) {
                console.error("Balance fetch failed", err);
            }
        };

        fetchBalance();
    }, [walletAddress]);

    // ================= RESET INVEST ON CLOSE =================
    useEffect(() => {
        if (!openInvest) {
            setDepositAmount("");
            setIsDepositMode(false);
        }
    }, [openInvest]);

    // ================= RESET BORROW ON CLOSE =================
    useEffect(() => {
        if (!openBorrow) {
            setBorrowAmount("");
            setCollateralAddress("");
            setHasCollateral(null);
        }
    }, [openBorrow]);

    const isInvalidDeposit =
        depositAmount !== "" && Number(depositAmount) > balance;

    return (
        <>
            {/* ================= INVEST ================= */}
            <Dialog open={openInvest} onOpenChange={setOpenInvest}>
                <DialogContent className="bg-neutral-900 border border-white/10 text-white max-w-lg p-8">

                    <DialogHeader>
                        <DialogTitle className="text-xl font-light">
                            Investment
                        </DialogTitle>
                    </DialogHeader>

                    <div className="text-sm text-gray-400">
                        Wallet Balance
                    </div>

                    <div className="text-2xl font-light mb-6">
                        {balance.toFixed(4)} ALGO
                    </div>

                    {isDepositMode && (
                        <input
                            type="number"
                            placeholder="Enter amount"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            className="w-full p-4 mb-4 bg-black border border-white/10 rounded-xl text-white"
                        />
                    )}

                    {isInvalidDeposit && (
                        <p className="text-red-400 text-sm mb-3">
                            Amount exceeds wallet balance
                        </p>
                    )}

                    <div className="grid grid-cols-2 gap-5">

                        <button
                            onClick={() => setIsDepositMode(true)}
                            className="p-4 border border-white/10 rounded-xl hover:bg-white/5 transition"
                        >
                            Deposit
                        </button>

                        <button
                            disabled={isDepositMode}
                            className={`
                                p-4 border border-white/10 rounded-xl transition
                                ${isDepositMode
                                ? "opacity-40 cursor-not-allowed"
                                : "hover:bg-white/5"}
                            `}
                        >
                            Withdraw
                        </button>
                    </div>

                    {isDepositMode && !isInvalidDeposit && depositAmount && (
                        <button
                            onClick={() => {
                                console.log("Deposit:", depositAmount);
                                setOpenInvest(false);
                            }}
                            className="mt-6 w-full p-4 border border-white/10 rounded-xl hover:bg-white/5 transition"
                        >
                            Confirm Deposit
                        </button>
                    )}

                </DialogContent>
            </Dialog>

            {/* ================= BORROW ================= */}
            <Dialog open={openBorrow} onOpenChange={setOpenBorrow}>
                <DialogContent className="bg-neutral-900 border border-white/10 text-white max-w-lg p-8">

                    <DialogHeader>
                        <DialogTitle className="text-xl font-light">
                            Borrow
                        </DialogTitle>
                    </DialogHeader>

                    {/* STEP 1: ASK COLLATERAL */}
                    {hasCollateral === null && (
                        <div className="space-y-4">
                            <p className="text-gray-400">
                                Do you have collateral?
                            </p>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setHasCollateral(true)}
                                    className="p-4 border border-white/10 rounded-xl hover:bg-white/5 transition"
                                >
                                    Yes
                                </button>

                                <button
                                    onClick={() => setHasCollateral(false)}
                                    className="p-4 border border-white/10 rounded-xl hover:bg-white/5 transition"
                                >
                                    No
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: NO COLLATERAL */}
                    {hasCollateral === false && (
                        <p className="text-red-400">
                            Sorry, this is unavailable.
                        </p>
                    )}

                    {/* STEP 3: FULL FORM */}
                    {hasCollateral === true && (
                        <>
                            <input
                                type="number"
                                placeholder="Amount"
                                value={borrowAmount}
                                onChange={(e) => setBorrowAmount(e.target.value)}
                                className="w-full p-4 bg-black border border-white/10 rounded-xl text-white mb-4"
                            />

                            <input
                                type="text"
                                placeholder="Collateral Address"
                                value={collateralAddress}
                                onChange={(e) => setCollateralAddress(e.target.value)}
                                className="w-full p-4 bg-black border border-white/10 rounded-xl text-white mb-6"
                            />

                            <button
                                onClick={() => {
                                    console.log("Borrow:", borrowAmount, collateralAddress);
                                    setOpenBorrow(false);
                                }}
                                className="w-full p-4 border border-white/10 rounded-xl hover:bg-white/5 transition"
                            >
                                Borrow
                            </button>
                        </>
                    )}

                </DialogContent>
            </Dialog>
        </>
    );
};

export default FinanceDialog;