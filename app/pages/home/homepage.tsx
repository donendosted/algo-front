import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import WalletDialog from '../../components/WalletDialog';
import DotGrid from '../../components/DotGrid';
import { connectLuteWallet, connectPeraWallet } from '../../utils/walletService';
import { toast } from "sonner";

const BACKEND = "http://localhost:3000"; // change this

const Index = () => {
    const navigate = useNavigate();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [authStep, setAuthStep] = useState<'wallet' | 'login' | 'signup' | null>(null);
    const [walletAddress, setWalletAddress] = useState<string>("");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [isConnecting, setIsConnecting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // ✅ Check token on load
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            navigate("/dashboard");
        }
    }, []);

    const openWalletConnect = () => {
        setAuthStep('wallet');
        setIsDialogOpen(true);
        setErrorMessage(null);
        setPassword("");
        setConfirmPassword("");
    };

    // ✅ WALLET SELECT
    const handleWalletSelect = async (wallet: 'lute' | 'pera' | 'exodus') => {
        try {
            setIsConnecting(true);
            setErrorMessage(null);

            let address = "";

            if (wallet === 'lute') {
                address = await connectLuteWallet();
                toast("Lute wallet connected!");
            }
            else if (wallet === 'pera') {
                address = await connectPeraWallet();
                toast("Pera wallet connected!");
            }
            else if (wallet === 'exodus') {
                toast("Exodus not implemented yet");
                setIsDialogOpen(false);
                return;
            }

            setWalletAddress(address);
            setAuthStep('login');

        } catch (err: any) {
            setErrorMessage("Wallet connection failed");
        } finally {
            setIsConnecting(false);
        }
    };

    // ✅ LOGIN
    const handleLogin = async () => {
        try {
            const res = await axios.post(`${BACKEND}/login`, {
                address: walletAddress,
                password
            });

            // ✅ ONLY on success
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("address", walletAddress);

            navigate("/dashboard");

        } catch (err: any) {
            setAuthStep('signup');
            setErrorMessage("User not found. Create account.");
        }
    };

    // ✅ SIGNUP
    const handleSignup = async () => {
        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match");
            return;
        }

        try {
            await axios.post(`${BACKEND}/signup`, {
                address: walletAddress,
                password
            });

            toast("Signup successful. Please login.");
            window.location.reload();

        } catch (err: any) {
            setErrorMessage("Signup failed");
        }
    };

    return (
        <div className="relative h-screen bg-gray-900 overflow-hidden">

            {/* DotGrid */}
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

            {/* Center */}
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">

                <div className="p-[2px] rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 shadow-[0_0_40px_rgba(168,85,247,0.6)]">
                    <button
                        onClick={openWalletConnect}
                        disabled={isConnecting}
                        className={`
                            group px-16 py-6 rounded-full bg-neutral-950 text-white font-semibold flex gap-3 items-center transition
                            ${isConnecting ? "opacity-50 cursor-not-allowed" : "hover:scale-105"}
                        `}
                    >
                        {isConnecting ? "Connecting..." : "Get Started →"}
                    </button>
                </div>

                {errorMessage && (
                    <div className="mt-4 text-red-400 text-center max-w-md">
                        {errorMessage}
                    </div>
                )}
            </div>

            {/* MODAL */}
            {isDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">

                    {/* WALLET */}
                    {authStep === 'wallet' && (
                        <WalletDialog
                            isOpen={true}
                            isConnecting={isConnecting}
                            onClose={() => setIsDialogOpen(false)}
                            onWalletSelect={handleWalletSelect}
                        />
                    )}

                    {/* LOGIN */}
                    {authStep === 'login' && (
                        <div className="bg-neutral-900/90 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-96">
                            <h2 className="text-white text-xl mb-4 text-center">Enter Password</h2>

                            <input
                                type="password"
                                placeholder="Password"
                                className="w-full p-3 mb-4 bg-black text-white rounded"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            <button
                                onClick={handleLogin}
                                className="w-full p-3 bg-violet-600 rounded text-white hover:bg-violet-500 transition"
                            >
                                Login
                            </button>
                        </div>
                    )}

                    {/* SIGNUP */}
                    {authStep === 'signup' && (
                        <div className="bg-neutral-900/90 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-96">
                            <h2 className="text-white text-xl mb-4 text-center">Create Account</h2>

                            <input
                                type="password"
                                placeholder="Password"
                                className="w-full p-3 mb-3 bg-black text-white rounded"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            <input
                                type="password"
                                placeholder="Confirm Password"
                                className="w-full p-3 mb-4 bg-black text-white rounded"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />

                            <button
                                onClick={handleSignup}
                                className="w-full p-3 bg-fuchsia-600 rounded text-white hover:bg-fuchsia-500 transition"
                            >
                                Sign Up
                            </button>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};

export default Index;