import { 
  voters, elections, votedElections,
  type Voter, type InsertVoter,
  type Election, type InsertElection,
  type VotedElection, type InsertVotedElection
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getVoterByWalletHash(walletHash: string): Promise<Voter | undefined>;
  createVoter(voter: InsertVoter): Promise<Voter>;
  getVoterVotedElections(voterId: string): Promise<VotedElection[]>;
  recordVote(votedElection: InsertVotedElection): Promise<VotedElection>;
  getVoteCounts(electionId: number): Promise<{ optionIndex: number; count: number }[]>;
  
  getAllElections(): Promise<Election[]>;
  getElectionById(id: number): Promise<Election | undefined>;
  createElection(election: InsertElection): Promise<Election>;
  getTotalVotesForElection(electionId: number): Promise<number>;
  
  getVoterCount(): Promise<number>;
  getActiveElectionCount(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getVoterByWalletHash(walletHash: string): Promise<Voter | undefined> {
    const [voter] = await db.select().from(voters).where(eq(voters.walletHash, walletHash));
    return voter || undefined;
  }

  async createVoter(insertVoter: InsertVoter): Promise<Voter> {
    const [voter] = await db.insert(voters).values(insertVoter).returning();
    return voter;
  }

  async getVoterVotedElections(voterId: string): Promise<VotedElection[]> {
    return await db.select().from(votedElections).where(eq(votedElections.voterId, voterId));
  }

  async recordVote(insertVotedElection: InsertVotedElection): Promise<VotedElection> {
    const [voted] = await db.insert(votedElections).values(insertVotedElection).returning();
    return voted;
  }

  async getAllElections(): Promise<Election[]> {
    return await db.select().from(elections).orderBy(desc(elections.createdAt));
  }

  async getElectionById(id: number): Promise<Election | undefined> {
    const [election] = await db.select().from(elections).where(eq(elections.id, id));
    return election || undefined;
  }

  async createElection(insertElection: InsertElection): Promise<Election> {
    const [election] = await db.insert(elections).values(insertElection).returning();
    return election;
  }

  async getVoterCount(): Promise<number> {
    const result = await db.select().from(voters);
    return result.length;
  }

  async getActiveElectionCount(): Promise<number> {
    const result = await db.select().from(elections).where(eq(elections.active, true));
    return result.length;
  }

  async getVoteCounts(electionId: number): Promise<{ optionIndex: number; count: number }[]> {
    const votes = await db.select().from(votedElections).where(eq(votedElections.electionId, electionId));
    
    const counts = new Map<number, number>();
    for (const vote of votes) {
      counts.set(vote.optionIndex, (counts.get(vote.optionIndex) || 0) + 1);
    }
    
    return Array.from(counts.entries()).map(([optionIndex, count]) => ({ optionIndex, count }));
  }

  async getTotalVotesForElection(electionId: number): Promise<number> {
    const votes = await db.select().from(votedElections).where(eq(votedElections.electionId, electionId));
    return votes.length;
  }
}

export const storage = new DatabaseStorage();
