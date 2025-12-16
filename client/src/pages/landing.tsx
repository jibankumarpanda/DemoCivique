import { Link } from "wouter";
import { Shield, Link2, Users, Wallet, Vote, BarChart3, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWallet } from "@/contexts/wallet-context";
import { HealthStatus } from "@/components/health-status";

export default function LandingPage() {
  const { wallet, connect, isConnecting } = useWallet();

  const features = [
    {
      icon: Shield,
      title: "Secure & Tamper-Proof",
      description: "Every vote is cryptographically secured and recorded on the Ethereum blockchain, ensuring complete integrity.",
    },
    {
      icon: Link2,
      title: "Blockchain Verified",
      description: "All election results are verifiable on-chain, providing unprecedented transparency and auditability.",
    },
    {
      icon: Users,
      title: "Decentralized Trust",
      description: "No single entity controls the voting process. Power is distributed across the network.",
    },
  ];

  const steps = [
    {
      number: 1,
      title: "Connect Wallet",
      description: "Link your Ethereum wallet to authenticate your identity securely.",
      icon: Wallet,
    },
    {
      number: 2,
      title: "Browse Elections",
      description: "Explore available elections and review candidate options.",
      icon: Vote,
    },
    {
      number: 3,
      title: "Cast Your Vote",
      description: "Select your choice and submit your vote to the blockchain.",
      icon: CheckCircle2,
    },
    {
      number: 4,
      title: "View Results",
      description: "Watch real-time results update as votes are counted.",
      icon: BarChart3,
    },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-24 md:py-32">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              Ethereum Sepolia Testnet
            </Badge>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              Decentralized{" "}
              <span className="text-primary">Voting Platform</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Transparent, secure, and blockchain-verified elections. Your vote matters, and now it's protected by the power of decentralization.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {wallet ? (
                <Link href="/elections">
                  <Button size="lg" className="gap-2" data-testid="button-browse-elections">
                    Browse Elections
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button
                  size="lg"
                  onClick={connect}
                  disabled={isConnecting}
                  className="gap-2"
                  data-testid="button-hero-connect"
                >
                  <Wallet className="h-4 w-4" />
                  {isConnecting ? "Connecting..." : "Connect Wallet to Register"}
                </Button>
              )}
              <Link href="/elections">
                <Button variant="outline" size="lg" data-testid="button-view-all-elections">
                  View All Elections
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Shield className="h-4 w-4" />
                Ethereum Sepolia
              </span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                Database Verified
              </span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                Open Source
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Decentralized Voting?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Traditional voting systems are vulnerable to manipulation. Blockchain technology ensures every vote is secure, transparent, and immutable.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardContent className="pt-8 pb-6 space-y-4">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Participate in secure, blockchain-verified elections in just four simple steps.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-border -translate-y-1/2 z-0" />
            
            {steps.map((step) => (
              <div key={step.number} className="relative z-10">
                <Card className="text-center h-full">
                  <CardContent className="pt-8 pb-6 space-y-4">
                    <div className="relative">
                      <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center mx-auto text-primary-foreground font-bold text-xl font-display">
                        {step.number}
                      </div>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center mx-auto">
                      <step.icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Vote className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">E-Voting DApp</span>
            </div>
            <HealthStatus />
            <p className="text-sm text-muted-foreground">
              Built on Ethereum Sepolia Testnet
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
