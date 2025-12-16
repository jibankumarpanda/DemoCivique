import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

interface ResultsDisplayProps {
  results: { option: string; votes: number }[];
  totalVotes: number;
  cached?: boolean;
  timestamp?: string;
  showLive?: boolean;
}

export function ResultsDisplay({
  results,
  totalVotes,
  cached = false,
  timestamp,
  showLive = false,
}: ResultsDisplayProps) {
  const maxVotes = Math.max(...results.map((r) => r.votes), 1);
  const sortedResults = [...results].sort((a, b) => b.votes - a.votes);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
        <CardTitle className="text-xl">Results</CardTitle>
        <div className="flex items-center gap-2">
          {showLive && (
            <Badge className="gap-1 bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              Live
            </Badge>
          )}
          {cached && (
            <Badge variant="outline" className="text-xs">
              Cached
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center pb-4 border-b">
          <p className="text-sm text-muted-foreground mb-1">Total Votes</p>
          <p className="text-4xl font-bold font-display">{totalVotes.toLocaleString()}</p>
        </div>

        <div className="space-y-4">
          {sortedResults.map((result, index) => {
            const percentage = totalVotes > 0 ? (result.votes / totalVotes) * 100 : 0;
            const isLeading = index === 0 && result.votes > 0;

            return (
              <div key={result.option} className="space-y-2" data-testid={`result-option-${index}`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="font-medium truncate">{result.option}</span>
                    {isLeading && (
                      <Badge className="bg-primary/10 text-primary border-primary/20">
                        Leading
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-display font-semibold">
                      {percentage.toFixed(1)}%
                    </span>
                    <span className="text-sm text-muted-foreground w-16 text-right">
                      {result.votes.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isLeading ? "bg-primary" : "bg-primary/60"
                    }`}
                    style={{ width: `${(result.votes / maxVotes) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {timestamp && (
          <p className="text-xs text-muted-foreground italic text-center pt-4">
            Last updated {formatDistanceToNow(new Date(timestamp), { addSuffix: true })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function ResultsDisplaySkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
        <div className="h-6 w-20 bg-muted animate-pulse rounded" />
        <div className="h-6 w-12 bg-muted animate-pulse rounded-full" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center pb-4 border-b">
          <div className="h-4 w-16 bg-muted animate-pulse rounded mx-auto mb-2" />
          <div className="h-10 w-24 bg-muted animate-pulse rounded mx-auto" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                <div className="h-4 w-16 bg-muted animate-pulse rounded" />
              </div>
              <div className="h-3 w-full bg-muted animate-pulse rounded-full" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
