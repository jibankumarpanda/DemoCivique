import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { 
  ArrowLeft, Calendar, Users, Clock, CheckCircle2, 
  ExternalLink, Copy, AlertCircle, Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { VotingInterface } from "@/components/voting-interface";
import { ResultsDisplay, ResultsDisplaySkeleton } from "@/components/results-display";
import { useWallet } from "@/contexts/wallet-context";
import type { ElectionWithResults } from "@shared/schema";
import { format, formatDistanceToNow, isAfter, isBefore } from "date-fns";

interface ResultsData {
  electionId: number;
  results: { option: string; votes: number }[];
  totalVotes: number;
  cached: boolean;
  timestamp: string;
}

export default function ElectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { votedElections, checkRegistration } = useWallet();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const electionId = parseInt(id || "0", 10);
  const hasVoted = votedElections.includes(electionId);

  const { data: election, isLoading: electionLoading, error: electionError } = useQuery<ElectionWithResults>({
    queryKey: ["/api/elections", electionId],
  });

  const { data: results, isLoading: resultsLoading } = useQuery<ResultsData>({
    queryKey: ["/api/results", electionId],
    refetchInterval: 10000,
  });

  const handleCopyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Copied",
      description: "Contract address copied to clipboard",
    });
  };

  const handleVoteSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/elections"] });
    queryClient.invalidateQueries({ queryKey: ["/api/results", electionId] });
    checkRegistration();
  };

  if (electionLoading) {
    return <ElectionDetailSkeleton />;
  }

  if (electionError || !election) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold">Election Not Found</h1>
          <p className="text-muted-foreground">
            The election you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/elections">
            <Button>Back to Elections</Button>
          </Link>
        </div>
      </div>
    );
  }

  const now = new Date();
  const startDate = new Date(election.startDate);
  const endDate = new Date(election.endDate);
  const isActive = election.active && isAfter(now, startDate) && isBefore(now, endDate);
  const hasEnded = isAfter(now, endDate);
  const hasNotStarted = isBefore(now, startDate);

  const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS || "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb";

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/elections">
          <Button variant="ghost" className="gap-2 -ml-2" data-testid="button-back-elections">
            <ArrowLeft className="h-4 w-4" />
            Back to Elections
          </Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  {hasEnded ? (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      Ended {formatDistanceToNow(endDate, { addSuffix: true })}
                    </Badge>
                  ) : hasNotStarted ? (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      Starts {formatDistanceToNow(startDate, { addSuffix: true })}
                    </Badge>
                  ) : isActive ? (
                    <Badge className="gap-1 bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                      </span>
                      Active - Ends {formatDistanceToNow(endDate, { addSuffix: true })}
                    </Badge>
                  ) : null}
                </div>
                {hasVoted && (
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                    You Voted
                  </Badge>
                )}
              </div>
              <CardTitle className="text-2xl md:text-3xl">{election.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {format(startDate, "MMM d, yyyy")} - {format(endDate, "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-display font-semibold">
                    {election.totalVotes.toLocaleString()}
                  </span>
                  <span className="text-muted-foreground">total votes</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-muted-foreground">Options:</span>
                {election.options.map((option, index) => (
                  <Badge key={index} variant="outline">
                    {option}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {isActive && !hasVoted ? (
            <VotingInterface
              electionId={electionId}
              question={election.question}
              options={election.options}
              onVoteSuccess={handleVoteSuccess}
            />
          ) : resultsLoading ? (
            <ResultsDisplaySkeleton />
          ) : results ? (
            <ResultsDisplay
              results={results.results}
              totalVotes={results.totalVotes}
              cached={results.cached}
              timestamp={results.timestamp}
              showLive={isActive}
            />
          ) : null}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Blockchain Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Contract Address</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-muted px-2 py-1.5 rounded truncate">
                    {contractAddress}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleCopyAddress(contractAddress)}
                    data-testid="button-copy-contract"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Network</p>
                <Badge variant="outline">Ethereum Sepolia Testnet</Badge>
              </div>

              <a
                href={`https://sepolia.etherscan.io/address/${contractAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                View on Etherscan
                <ExternalLink className="h-3 w-3" />
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Voting Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasVoted ? (
                <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Vote Recorded</span>
                </div>
              ) : isActive ? (
                <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-medium">Not Yet Voted</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  <span className="font-medium">
                    {hasEnded ? "Voting Closed" : "Voting Not Started"}
                  </span>
                </div>
              )}

              <p className="text-sm text-muted-foreground">
                {hasVoted
                  ? "Your vote has been permanently recorded on the Ethereum blockchain."
                  : isActive
                  ? "Cast your vote before the election ends to have your voice heard."
                  : hasEnded
                  ? "This election has ended. You can still view the final results."
                  : "This election has not started yet. Check back when voting opens."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ElectionDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Skeleton className="h-9 w-40" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-24" />
              </div>
              <Skeleton className="h-10 w-full" />
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-6">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-32" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-16" />
              </div>
            </CardContent>
          </Card>
          <ResultsDisplaySkeleton />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-5 w-28" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
