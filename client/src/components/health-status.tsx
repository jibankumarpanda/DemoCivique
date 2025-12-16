import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Database, Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface HealthData {
  status: string;
  uptime: number;
  timestamp: string;
  connections: {
    mongodb: string;
    blockchain: string;
  };
  stats?: {
    totalVoters: number;
    activeElections: number;
    cacheHitRate: string;
  };
}

export function HealthStatus() {
  const { data, isLoading, isError } = useQuery<HealthData>({
    queryKey: ["/api", "health"],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="h-2 w-2 rounded-full bg-muted animate-pulse" />
        Checking status...
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex items-center gap-2 text-sm text-destructive">
        <XCircle className="h-4 w-4" />
        System unavailable
      </div>
    );
  }

  const isHealthy = data.status === "healthy";
  const dbConnected = data.connections.mongodb === "connected";
  const blockchainConnected = data.connections.blockchain === "connected";

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Badge
        variant={isHealthy ? "outline" : "destructive"}
        className={`gap-1 ${isHealthy ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20" : ""}`}
      >
        {isHealthy ? (
          <CheckCircle2 className="h-3 w-3" />
        ) : (
          <XCircle className="h-3 w-3" />
        )}
        {isHealthy ? "System Healthy" : "System Issues"}
      </Badge>

      <div className="flex items-center gap-1 text-muted-foreground">
        <Database className="h-3 w-3" />
        <span className={dbConnected ? "text-green-600 dark:text-green-400" : "text-destructive"}>
          DB
        </span>
      </div>

      <div className="flex items-center gap-1 text-muted-foreground">
        <Link2 className="h-3 w-3" />
        <span className={blockchainConnected ? "text-green-600 dark:text-green-400" : "text-destructive"}>
          Blockchain
        </span>
      </div>

      {data.stats && (
        <>
          <span className="text-muted-foreground">|</span>
          <span className="text-muted-foreground">
            {data.stats.totalVoters.toLocaleString()} voters
          </span>
          <span className="text-muted-foreground">
            {data.stats.activeElections} active
          </span>
        </>
      )}
    </div>
  );
}
