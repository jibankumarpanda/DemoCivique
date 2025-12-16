import { useState } from "react";
import { Check, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/contexts/wallet-context";

interface VotingInterfaceProps {
  electionId: number;
  question: string;
  options: string[];
  onVoteSuccess?: () => void;
}

type VoteStep = "select" | "confirm" | "processing" | "success" | "error";

export function VotingInterface({
  electionId,
  question,
  options,
  onVoteSuccess,
}: VotingInterfaceProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [step, setStep] = useState<VoteStep>("select");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { wallet, isRegistered } = useWallet();
  const { toast } = useToast();

  const handleVote = async () => {
    if (selectedOption === null || !wallet) return;

    setStep("processing");
    setError(null);

    try {
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet,
          electionId,
          optionIndex: selectedOption,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to cast vote");
      }
      
      setTxHash(data.txHash);
      setStep("success");
      
      toast({
        title: "Vote Cast Successfully",
        description: "Your vote has been recorded.",
      });
      
      onVoteSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cast vote");
      setStep("error");
    }
  };

  if (!wallet) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold text-lg mb-2">Connect Your Wallet</h3>
          <p className="text-muted-foreground">
            Please connect your wallet to cast your vote.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!isRegistered) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Registration Required</h3>
          <p className="text-muted-foreground mb-4">
            You need to register as a voter before you can cast your vote.
          </p>
          <RegisterButton />
        </CardContent>
      </Card>
    );
  }

  if (step === "success") {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-green-500" />
          </div>
          <h3 className="font-semibold text-xl mb-2">Vote Cast Successfully!</h3>
          <p className="text-muted-foreground mb-4">
            Your vote for "{options[selectedOption!]}" has been recorded.
          </p>
          {txHash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              View on Etherscan
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </CardContent>
      </Card>
    );
  }

  if (step === "error") {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <h3 className="font-semibold text-xl mb-2">Transaction Failed</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => setStep("select")} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => setSelectedOption(index)}
            disabled={step === "processing"}
            className={`w-full p-4 rounded-lg border-2 text-left transition-all hover-elevate active-elevate-2 ${
              selectedOption === index
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            data-testid={`option-${index}`}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium">{option}</span>
              {selectedOption === index && (
                <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <Check className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </div>
          </button>
        ))}
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        {step === "confirm" && (
          <div className="w-full p-4 rounded-lg bg-muted text-center">
            <p className="text-sm text-muted-foreground mb-1">You are about to vote for:</p>
            <p className="font-semibold">{options[selectedOption!]}</p>
          </div>
        )}
        
        <div className="flex gap-3 w-full">
          {step === "confirm" && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setStep("select")}
            >
              Back
            </Button>
          )}
          <Button
            className="flex-1"
            disabled={selectedOption === null || step === "processing"}
            onClick={() => {
              if (step === "select") {
                setStep("confirm");
              } else if (step === "confirm") {
                handleVote();
              }
            }}
            data-testid="button-cast-vote"
          >
            {step === "processing" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : step === "confirm" ? (
              "Confirm Vote"
            ) : (
              "Cast Vote"
            )}
          </Button>
        </div>

        {step === "processing" && (
          <div className="w-full space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-muted-foreground">Transaction pending...</span>
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

function RegisterButton() {
  const { wallet, checkRegistration } = useWallet();
  const [isRegistering, setIsRegistering] = useState(false);
  const { toast } = useToast();

  const handleRegister = async () => {
    if (!wallet) return;

    setIsRegistering(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Registration Successful",
          description: "You are now registered as a voter.",
        });
        await checkRegistration();
      } else {
        toast({
          title: "Registration Failed",
          description: data.error || "Failed to register",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "An error occurred during registration.",
        variant: "destructive",
      });
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <Button onClick={handleRegister} disabled={isRegistering} data-testid="button-register">
      {isRegistering ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Registering...
        </>
      ) : (
        "Register to Vote"
      )}
    </Button>
  );
}
