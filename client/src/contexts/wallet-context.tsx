import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface WalletContextType {
  wallet: string | null;
  isConnecting: boolean;
  isRegistered: boolean;
  votedElections: number[];
  hasMetaMask: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  checkRegistration: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [votedElections, setVotedElections] = useState<number[]>([]);
  const [hasMetaMask, setHasMetaMask] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setHasMetaMask(typeof window.ethereum !== "undefined");
  }, []);

  const checkRegistration = useCallback(async () => {
    if (!wallet) return;

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsRegistered(data.registered);
        setVotedElections(data.elections || []);
      }
    } catch (error) {
      console.error("Error checking registration:", error);
    }
  }, [wallet]);

  const connect = useCallback(async () => {
    if (typeof window.ethereum === "undefined") {
      toast({
        title: "MetaMask Not Found",
        description: "Please install MetaMask to connect your wallet.",
        variant: "destructive",
      });
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts && accounts.length > 0) {
        setWallet(accounts[0]);
        localStorage.setItem("connected_wallet", accounts[0]);
        toast({
          title: "Wallet Connected",
          description: `Connected to ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
        });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to connect wallet";
      toast({
        title: "Connection Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  }, [toast]);

  const disconnect = useCallback(() => {
    setWallet(null);
    setIsRegistered(false);
    setVotedElections([]);
    localStorage.removeItem("connected_wallet");
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected.",
    });
  }, [toast]);

  useEffect(() => {
    const savedWallet = localStorage.getItem("connected_wallet");
    if (savedWallet) {
      setWallet(savedWallet);
    }
  }, []);

  useEffect(() => {
    if (wallet) {
      checkRegistration();
    }
  }, [wallet, checkRegistration]);

  useEffect(() => {
    if (typeof window.ethereum !== "undefined") {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect();
        } else if (accounts[0] !== wallet) {
          setWallet(accounts[0]);
          localStorage.setItem("connected_wallet", accounts[0]);
        }
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      };
    }
  }, [wallet, disconnect]);

  return (
    <WalletContext.Provider
      value={{
        wallet,
        isConnecting,
        isRegistered,
        votedElections,
        hasMetaMask,
        connect,
        disconnect,
        checkRegistration,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}
