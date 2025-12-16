import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter, Vote } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ElectionCard, ElectionCardSkeleton } from "@/components/election-card";
import { useWallet } from "@/contexts/wallet-context";
import type { ElectionWithResults } from "@shared/schema";
import { isAfter, isBefore } from "date-fns";

type FilterType = "all" | "active" | "ended";
type SortType = "newest" | "most-voted" | "ending-soon";

export default function ElectionsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("newest");
  const { votedElections } = useWallet();

  const { data, isLoading } = useQuery<{ elections: ElectionWithResults[] }>({
    queryKey: ["/api/elections"],
  });
  
  const elections = data?.elections;

  const filteredElections = elections
    ?.filter((election) => {
      const matchesSearch = election.question
        .toLowerCase()
        .includes(search.toLowerCase());

      const now = new Date();
      const endDate = new Date(election.endDate);
      const startDate = new Date(election.startDate);
      const isActive = election.active && isAfter(now, startDate) && isBefore(now, endDate);
      const hasEnded = isAfter(now, endDate);

      if (filter === "active") return matchesSearch && isActive;
      if (filter === "ended") return matchesSearch && hasEnded;
      return matchesSearch;
    })
    .sort((a, b) => {
      if (sort === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sort === "most-voted") {
        return b.totalVotes - a.totalVotes;
      }
      if (sort === "ending-soon") {
        return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      }
      return 0;
    });

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Browse Elections</h1>
        <p className="text-muted-foreground">
          Explore and participate in blockchain-verified elections.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search elections..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-elections"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
            <TabsList>
              <TabsTrigger value="all" data-testid="tab-filter-all">All</TabsTrigger>
              <TabsTrigger value="active" data-testid="tab-filter-active">Active</TabsTrigger>
              <TabsTrigger value="ended" data-testid="tab-filter-ended">Ended</TabsTrigger>
            </TabsList>
          </Tabs>

          <Select value={sort} onValueChange={(v) => setSort(v as SortType)}>
            <SelectTrigger className="w-40" data-testid="select-sort">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="most-voted">Most Voted</SelectItem>
              <SelectItem value="ending-soon">Ending Soon</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ElectionCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredElections && filteredElections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredElections.map((election) => (
            <ElectionCard
              key={election.id}
              election={election}
              hasVoted={votedElections.includes(election.id)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <Vote className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-xl mb-2">No Elections Found</h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              {search
                ? "No elections match your search criteria. Try adjusting your filters."
                : "There are no elections available at the moment. Check back later!"}
            </p>
            {search && (
              <Button variant="outline" onClick={() => setSearch("")}>
                Clear Search
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
