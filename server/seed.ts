import { db } from "./db";
import { elections } from "@shared/schema";

const sampleElections = [
  {
    id: 0,
    question: "Which blockchain should we use for our main platform?",
    options: ["Ethereum", "Polygon", "Solana", "Avalanche"],
    active: true,
    startDate: new Date("2024-01-01"),
    endDate: new Date("2025-12-31"),
  },
  {
    id: 1,
    question: "What should be our next major feature?",
    options: ["Mobile App", "Multi-sig Voting", "DAO Integration", "Anonymous Voting"],
    active: true,
    startDate: new Date("2024-06-01"),
    endDate: new Date("2025-06-01"),
  },
  {
    id: 2,
    question: "Should we transition to a Layer 2 solution?",
    options: ["Yes, Optimism", "Yes, Arbitrum", "No, stay on L1", "Yes, zkSync"],
    active: true,
    startDate: new Date("2024-09-01"),
    endDate: new Date("2025-09-01"),
  },
  {
    id: 3,
    question: "Community treasury allocation for Q1 2025",
    options: ["Development (60%)", "Marketing (40%)", "Equal Split (50/50)", "Community Grants (70%)"],
    active: false,
    startDate: new Date("2024-10-01"),
    endDate: new Date("2024-12-15"),
  },
  {
    id: 4,
    question: "Preferred governance token distribution model",
    options: ["Airdrop to early users", "Gradual vesting", "Stake-to-earn", "Quadratic distribution"],
    active: true,
    startDate: new Date("2024-11-15"),
    endDate: new Date("2025-11-15"),
  },
];

export async function seedElections() {
  try {
    console.log("Seeding elections...");
    
    for (const election of sampleElections) {
      try {
        await db.insert(elections).values(election).onConflictDoNothing();
        console.log(`Inserted election ${election.id}: ${election.question.substring(0, 40)}...`);
      } catch (error) {
        console.log(`Election ${election.id} already exists, skipping...`);
      }
    }
    
    console.log("Seeding complete!");
  } catch (error) {
    console.error("Seeding error:", error);
  }
}
