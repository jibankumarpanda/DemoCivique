import { ethers } from "ethers";

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb";
const SEPOLIA_RPC = process.env.SEPOLIA_RPC || "https://rpc.sepolia.org";

const ABI = [
  "function castVote(uint256 electionId, uint256 optionIndex) external",
  "function getResults(uint256 electionId) external view returns (uint256[] memory)",
  "function hasVoted(address voter, uint256 electionId) external view returns (bool)",
  "function getElectionDetails(uint256 electionId) external view returns (string memory question, string[] memory options, bool active)",
];

export const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC);
export const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

export async function getResults(electionId: number): Promise<number[]> {
  try {
    const results = await contract.getResults(electionId);
    return results.map((r: bigint) => Number(r));
  } catch (error) {
    console.error(`Blockchain error for election ${electionId}:`, error);
    return [];
  }
}

export async function hasVoted(wallet: string, electionId: number): Promise<boolean> {
  try {
    return await contract.hasVoted(wallet, electionId);
  } catch (error) {
    console.error(`Error checking vote status:`, error);
    return false;
  }
}

export function isValidAddress(address: string): boolean {
  return ethers.isAddress(address);
}

export async function checkBlockchainConnection(): Promise<boolean> {
  try {
    await provider.getBlockNumber();
    return true;
  } catch (error) {
    return false;
  }
}
