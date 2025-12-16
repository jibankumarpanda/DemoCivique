import { useQuery } from "@tanstack/react-query";
import { Vote, CheckCircle2, Clock, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/contexts/wallet-context";
import { ElectionCard, ElectionCardSkeleton } from "@/components/election-card";
import type { ElectionWithResults } from "@shared/schema";
import { Link } from "wouter";

export default function DashboardPage() {
  const { wallet, isRegistered, votedElections, connect, isConnecting, checkRegistration } = useWallet();

  const { data, isLoading } = useQuery<{ elections: ElectionWithResults[] }>({
    queryKey: ["/api/elections"],
    enabled: !!wallet,
  });
  
  const elections = data?.elections;

  if (!wallet) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto">
            <AlertCircle className="h-10 w-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold">Connect Your Wallet</h1>
          <p className="text-muted-foreground">
            Please connect your Ethereum wallet to view your voting dashboard and participate in elections.
          </p>
          <Button onClick={connect} disabled={isConnecting} size="lg" data-testid="button-connect-dashboard">
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              "Connect Wallet"
            )}
          </Button>
        </div>
      </div>
    );
  }

  const votedElectionsList = elections?.filter((e) =>
    votedElections.includes(e.id)
  ) || [];

  const availableElections = elections?.filter(
    (e) => e.active && !votedElections.includes(e.id)
  ) || [];

  const activeElectionsCount = elections?.filter((e) => e.active).length || 0;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Your Dashboard</h1>
        <p className="text-muted-foreground">
          View your voting activity and available elections.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Vote className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Elections Available</p>
                <p className="text-3xl font-bold font-display">
                  {isLoading ? "-" : elections?.length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Your Votes Cast</p>
                <p className="text-3xl font-bold font-display">
                  {votedElections.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                <Clock className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Elections</p>
                <p className="text-3xl font-bold font-display">
                  {isLoading ? "-" : activeElectionsCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {!isRegistered && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="py-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                <AlertCircle className="h-6 w-6 text-amber-500" />
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold">Complete Your Registration</h3>
                <p className="text-sm text-muted-foreground">
                  You need to register as a voter before you can participate in elections.
                </p>
              </div>
              <RegisterButton onSuccess={checkRegistration} />
            </div>
          </CardContent>
        </Card>
      )}

      {availableElections.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Available to Vote</h2>
            <Link href="/elections">
              <Button variant="ghost" size="sm" data-testid="link-view-all-elections">
                View All
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableElections.slice(0, 3).map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Your Voting History</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <ElectionCardSkeleton key={i} />
            ))}
          </div>
        ) : votedElectionsList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {votedElectionsList.map((election) => (
              <ElectionCard key={election.id} election={election} hasVoted />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Vote className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No Votes Yet</h3>
              <p className="text-muted-foreground mb-4">
                You haven't participated in any elections yet.
              </p>
              <Link href="/elections">
                <Button data-testid="button-browse-elections-empty">Browse Elections</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}

function RegisterButton({ onSuccess }: { onSuccess?: () => void }) {
  const { wallet } = useWallet();
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegister = async () => {
    if (!wallet) return;

    setIsRegistering(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet }),
      });

      if (response.ok) {
        onSuccess?.();
      }
    } catch (error) {
      console.error("Registration error:", error);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <Button onClick={handleRegister} disabled={isRegistering} data-testid="button-register-dashboard">
      {isRegistering ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Registering...
        </>
      ) : (
        "Register Now"
      )}
    </Button>
  );
}

import { useState } from "react";
