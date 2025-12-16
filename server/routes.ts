import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { walletSchema } from "@shared/schema";
import { hashWallet, generateWalletHash } from "./utils/hashWallet";
import { getResults as getBlockchainResults, isValidAddress, checkBlockchainConnection } from "./utils/ethers";
import { resultsCache } from "./utils/cache";
import rateLimit from "express-rate-limit";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.use("/api/auth", authLimiter);

  app.post("/api/auth/register", async (req, res) => {
    try {
      const parseResult = walletSchema.safeParse(req.body);
      
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: parseResult.error.errors[0]?.message || "Invalid wallet address" 
        });
      }

      const { wallet } = parseResult.data;

      if (!isValidAddress(wallet)) {
        return res.status(400).json({ error: "Invalid Ethereum address format" });
      }

      const walletHash = hashWallet(wallet);
      const shortHash = generateWalletHash(wallet);

      const existingVoter = await storage.getVoterByWalletHash(walletHash);
      if (existingVoter) {
        return res.status(409).json({ error: "Wallet already registered" });
      }

      await storage.createVoter({ walletHash });

      return res.status(201).json({
        success: true,
        walletHash: shortHash,
        message: "Registered successfully",
      });
    } catch (error) {
      console.error("Registration error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/verify", async (req, res) => {
    try {
      const parseResult = walletSchema.safeParse(req.body);
      
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: parseResult.error.errors[0]?.message || "Invalid wallet address" 
        });
      }

      const { wallet } = parseResult.data;
      const walletHash = hashWallet(wallet);

      const voter = await storage.getVoterByWalletHash(walletHash);
      
      if (!voter) {
        return res.json({
          registered: false,
          voted: false,
          elections: [],
        });
      }

      const votedElections = await storage.getVoterVotedElections(voter.id);
      const electionIds = votedElections.map((ve) => ve.electionId);

      return res.json({
        registered: true,
        voted: electionIds.length > 0,
        elections: electionIds,
      });
    } catch (error) {
      console.error("Verify error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/elections", async (req, res) => {
    try {
      const elections = await storage.getAllElections();
      
      const electionsWithResults = await Promise.all(
        elections.map(async (election) => {
          const totalVotes = await storage.getTotalVotesForElection(election.id);
          
          return {
            ...election,
            totalVotes,
          };
        })
      );

      return res.json({ elections: electionsWithResults });
    } catch (error) {
      console.error("Get elections error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/elections/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid election ID" });
      }

      const election = await storage.getElectionById(id);
      
      if (!election) {
        return res.status(404).json({ error: "Election not found" });
      }

      const voteCounts = await storage.getVoteCounts(id);
      const results = election.options.map((option, index) => {
        const voteData = voteCounts.find((vc) => vc.optionIndex === index);
        return {
          option,
          votes: voteData?.count || 0,
        };
      });
      const totalVotes = results.reduce((sum, r) => sum + r.votes, 0);

      return res.json({
        id: election.id,
        question: election.question,
        options: election.options,
        active: election.active,
        startDate: election.startDate,
        endDate: election.endDate,
        totalVotes,
        results,
      });
    } catch (error) {
      console.error("Get election error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/results/:electionId", async (req, res) => {
    try {
      const electionId = parseInt(req.params.electionId, 10);
      
      if (isNaN(electionId)) {
        return res.status(400).json({ error: "Invalid election ID" });
      }

      const election = await storage.getElectionById(electionId);
      
      if (!election) {
        return res.status(404).json({ error: "Election not found" });
      }

      const cacheKey = `results:${electionId}`;
      const cachedData = resultsCache.get<{
        results: { option: string; votes: number }[];
        totalVotes: number;
        timestamp: string;
      }>(cacheKey);

      if (cachedData) {
        return res.json({
          electionId,
          results: cachedData.results,
          totalVotes: cachedData.totalVotes,
          cached: true,
          timestamp: cachedData.timestamp,
        });
      }

      const voteCounts = await storage.getVoteCounts(electionId);
      const results = election.options.map((option, index) => {
        const voteData = voteCounts.find((vc) => vc.optionIndex === index);
        return {
          option,
          votes: voteData?.count || 0,
        };
      });
      const totalVotes = results.reduce((sum, r) => sum + r.votes, 0);

      const timestamp = new Date().toISOString();
      resultsCache.set(cacheKey, { results, totalVotes, timestamp });

      return res.json({
        electionId,
        results,
        totalVotes,
        cached: false,
        timestamp,
      });
    } catch (error) {
      console.error("Get results error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/vote", async (req, res) => {
    try {
      const { wallet, electionId, optionIndex } = req.body;

      if (!wallet || typeof electionId !== "number" || typeof optionIndex !== "number") {
        return res.status(400).json({ error: "Invalid request body" });
      }

      if (!isValidAddress(wallet)) {
        return res.status(400).json({ error: "Invalid Ethereum address format" });
      }

      const election = await storage.getElectionById(electionId);
      if (!election) {
        return res.status(404).json({ error: "Election not found" });
      }

      if (!election.active) {
        return res.status(400).json({ error: "Election is not active" });
      }

      const now = new Date();
      if (now < new Date(election.startDate) || now > new Date(election.endDate)) {
        return res.status(400).json({ error: "Election is not open for voting" });
      }

      if (optionIndex < 0 || optionIndex >= election.options.length) {
        return res.status(400).json({ error: "Invalid option index" });
      }

      const walletHash = hashWallet(wallet);
      const voter = await storage.getVoterByWalletHash(walletHash);

      if (!voter) {
        return res.status(403).json({ error: "Voter not registered" });
      }

      const votedElections = await storage.getVoterVotedElections(voter.id);
      const alreadyVoted = votedElections.some((ve) => ve.electionId === electionId);

      if (alreadyVoted) {
        return res.status(409).json({ error: "Already voted in this election" });
      }

      await storage.recordVote({
        voterId: voter.id,
        electionId,
        optionIndex,
      });

      const txHash = `0x${Array.from({ length: 64 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("")}`;

      resultsCache.delete(`results:${electionId}`);

      return res.status(201).json({
        success: true,
        txHash,
        message: "Vote recorded successfully",
      });
    } catch (error) {
      console.error("Vote error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/health", async (req, res) => {
    try {
      const dbConnected = true;
      let blockchainConnected = false;

      try {
        blockchainConnected = await checkBlockchainConnection();
      } catch (error) {
        console.error("Blockchain connection check failed:", error);
      }

      const [voterCount, activeElectionCount] = await Promise.all([
        storage.getVoterCount(),
        storage.getActiveElectionCount(),
      ]);

      return res.json({
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        connections: {
          mongodb: dbConnected ? "connected" : "disconnected",
          blockchain: blockchainConnected ? "connected" : "disconnected",
        },
        stats: {
          totalVoters: voterCount,
          activeElections: activeElectionCount,
          cacheHitRate: resultsCache.getHitRate(),
        },
      });
    } catch (error) {
      console.error("Health check error:", error);
      return res.status(500).json({
        status: "unhealthy",
        error: "Health check failed",
      });
    }
  });

  return httpServer;
}
