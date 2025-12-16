import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const voters = pgTable("voters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletHash: text("wallet_hash").notNull().unique(),
  registeredAt: timestamp("registered_at").defaultNow().notNull(),
});

export const votedElections = pgTable("voted_elections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  voterId: varchar("voter_id").notNull().references(() => voters.id),
  electionId: integer("election_id").notNull(),
  optionIndex: integer("option_index").notNull(),
  votedAt: timestamp("voted_at").defaultNow().notNull(),
});

export const elections = pgTable("elections", {
  id: integer("id").primaryKey(),
  question: text("question").notNull(),
  options: text("options").array().notNull(),
  active: boolean("active").default(true).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const voterRelations = relations(voters, ({ many }) => ({
  votedElections: many(votedElections),
}));

export const votedElectionRelations = relations(votedElections, ({ one }) => ({
  voter: one(voters, {
    fields: [votedElections.voterId],
    references: [voters.id],
  }),
}));

export const insertVoterSchema = createInsertSchema(voters).omit({
  id: true,
  registeredAt: true,
});

export const insertVotedElectionSchema = createInsertSchema(votedElections).omit({
  id: true,
  votedAt: true,
});

export type VoteCount = {
  optionIndex: number;
  count: number;
};

export const insertElectionSchema = createInsertSchema(elections).omit({
  createdAt: true,
});

export const walletSchema = z.object({
  wallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum address format"),
});

export type InsertVoter = z.infer<typeof insertVoterSchema>;
export type Voter = typeof voters.$inferSelect;
export type InsertVotedElection = z.infer<typeof insertVotedElectionSchema>;
export type VotedElection = typeof votedElections.$inferSelect;
export type InsertElection = z.infer<typeof insertElectionSchema>;
export type Election = typeof elections.$inferSelect;

export type ElectionWithResults = Election & {
  totalVotes: number;
  results?: { option: string; votes: number }[];
};
