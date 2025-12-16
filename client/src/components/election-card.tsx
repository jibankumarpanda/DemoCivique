import { Link } from "wouter";
import { Calendar, Users, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ElectionWithResults } from "@shared/schema";
import { formatDistanceToNow, format, isAfter, isBefore } from "date-fns";

interface ElectionCardProps {
  election: ElectionWithResults;
  hasVoted?: boolean;
}

export function ElectionCard({ election, hasVoted = false }: ElectionCardProps) {
  const now = new Date();
  const startDate = new Date(election.startDate);
  const endDate = new Date(election.endDate);
  
  const isActive = election.active && isAfter(now, startDate) && isBefore(now, endDate);
  const hasEnded = isAfter(now, endDate);
  const hasNotStarted = isBefore(now, startDate);

  const getStatusBadge = () => {
    if (hasEnded) {
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          Ended
        </Badge>
      );
    }
    if (hasNotStarted) {
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          Upcoming
        </Badge>
      );
    }
    if (isActive) {
      return (
        <Badge className="gap-1 bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          Active
        </Badge>
      );
    }
    return null;
  };

  return (
    <Card className="group flex flex-col hover-elevate transition-all duration-200" data-testid={`card-election-${election.id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="space-y-1 min-w-0 flex-1">
          <h3 className="font-semibold text-lg leading-tight line-clamp-2">
            {election.question}
          </h3>
        </div>
        {getStatusBadge()}
      </CardHeader>
      
      <CardContent className="flex-1 space-y-4">
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            <span>{format(startDate, "MMM d, yyyy")}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            <span className="font-display font-medium text-foreground">
              {election.totalVotes.toLocaleString()}
            </span>
            <span>votes</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {election.options.slice(0, 3).map((option, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {option}
            </Badge>
          ))}
          {election.options.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{election.options.length - 3} more
            </Badge>
          )}
        </div>

        {hasVoted && (
          <div className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>You voted in this election</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-4">
        <Link href={`/elections/${election.id}`} className="w-full">
          <Button 
            variant={isActive && !hasVoted ? "default" : "outline"} 
            className="w-full"
            data-testid={`button-view-election-${election.id}`}
          >
            {hasEnded ? "View Results" : hasVoted ? "View Details" : isActive ? "Vote Now" : "View Details"}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ElectionCardSkeleton() {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="space-y-2 flex-1">
          <div className="h-5 w-3/4 bg-muted animate-pulse rounded" />
          <div className="h-5 w-1/2 bg-muted animate-pulse rounded" />
        </div>
        <div className="h-6 w-16 bg-muted animate-pulse rounded-full" />
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-4 w-24 bg-muted animate-pulse rounded" />
          <div className="h-4 w-20 bg-muted animate-pulse rounded" />
        </div>
        <div className="flex gap-2">
          <div className="h-6 w-16 bg-muted animate-pulse rounded-full" />
          <div className="h-6 w-20 bg-muted animate-pulse rounded-full" />
          <div className="h-6 w-14 bg-muted animate-pulse rounded-full" />
        </div>
      </CardContent>
      <CardFooter className="pt-4">
        <div className="h-9 w-full bg-muted animate-pulse rounded-md" />
      </CardFooter>
    </Card>
  );
}
