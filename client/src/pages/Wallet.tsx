import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, CreditCard, DollarSign, Plus, CheckCircle, XCircle, History } from "lucide-react";
import { SiCashapp, SiPaypal, SiVenmo } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface UserProfile {
  id: string;
  balance: number;
  username?: string;
}

interface Transaction {
  id: number;
  type: string;
  amount: number;
  status: string;
  createdAt: string;
  description?: string;
}

export default function WalletPage() {
  const { toast } = useToast();
  const [location] = useLocation();
  const [depositAmount, setDepositAmount] = useState("");
  
  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"],
  });

  const { data: transactions, isLoading: txLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/user/transactions"],
  });

  const [paymentMethod, setPaymentMethod] = useState<"card" | "paypal">("card");
  const [paypalOrderId, setPaypalOrderId] = useState<string | null>(null);

  const stripeDepositMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/stripe/create-deposit-session", { 
        amount: Math.round(amount * 100)
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({
        title: "Deposit Failed",
        description: "Could not create payment session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const paypalCreateMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/paypal/order", {
        amount: amount.toFixed(2),
        currency: "USD",
        intent: "CAPTURE"
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.id) {
        setPaypalOrderId(data.id);
        const approvalLink = data.links?.find((l: any) => l.rel === "approve");
        if (approvalLink?.href) {
          window.location.href = approvalLink.href;
        }
      }
    },
    onError: () => {
      toast({
        title: "PayPal Error",
        description: "Could not create PayPal order. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    
    if (params.get("success") === "true" && sessionId) {
      apiRequest("POST", "/api/stripe/verify-deposit", { sessionId })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            toast({
              title: "Deposit Successful",
              description: "Your funds have been added to your wallet.",
            });
            queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
            queryClient.invalidateQueries({ queryKey: ["/api/user/transactions"] });
          }
        })
        .catch(() => {
          toast({
            title: "Verification Issue",
            description: "Please refresh the page to see your updated balance.",
            variant: "destructive",
          });
        })
        .finally(() => {
          window.history.replaceState({}, "", "/wallet");
        });
    } else if (params.get("canceled") === "true") {
      toast({
        title: "Deposit Canceled",
        description: "Your deposit was canceled.",
        variant: "destructive",
      });
      window.history.replaceState({}, "", "/wallet");
    }
  }, [toast]);

  const handleDeposit = (method: "card" | "paypal") => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount < 1) {
      toast({
        title: "Invalid Amount",
        description: "Minimum deposit is $1.00",
        variant: "destructive",
      });
      return;
    }
    if (method === "card") {
      stripeDepositMutation.mutate(amount);
    } else {
      paypalCreateMutation.mutate(amount);
    }
  };

  const quickAmounts = [5, 10, 25, 50, 100];
  const balance = profile?.balance ?? 0;
  const balanceDollars = (balance / 100).toFixed(2);

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Wallet className="w-10 h-10 text-primary" />
          Wallet
        </h1>
        <p className="text-muted-foreground">Manage your funds for matches, tournaments, and betting.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="text-white font-display flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {profileLoading ? (
              <div className="h-16 bg-white/5 animate-pulse rounded-md" />
            ) : (
              <div className="text-5xl font-display font-bold text-primary" data-testid="text-balance">
                ${balanceDollars}
              </div>
            )}
            <p className="text-muted-foreground mt-2 text-sm">Available for matches and wagers</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="text-white font-display flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Add Funds
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Deposit using card, PayPal, or Venmo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((amt) => (
                <Button
                  key={amt}
                  variant="outline"
                  size="sm"
                  className="border-white/10"
                  onClick={() => setDepositAmount(String(amt))}
                  data-testid={`button-quick-${amt}`}
                >
                  ${amt}
                </Button>
              ))}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-white">Custom Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Enter amount"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="bg-background border-white/10"
                data-testid="input-deposit-amount"
              />
            </div>

            <div className="space-y-3">
              <Button
                className="w-full bg-primary text-black font-bold"
                onClick={() => handleDeposit("card")}
                disabled={stripeDepositMutation.isPending || paypalCreateMutation.isPending || !depositAmount}
                data-testid="button-deposit-card"
              >
                {stripeDepositMutation.isPending ? (
                  "Processing..."
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Deposit with Card
                  </>
                )}
              </Button>

              <div className="flex items-center gap-2 text-xs text-muted-foreground pl-1">
                <SiCashapp className="w-3.5 h-3.5" />
                <span>Cash App Pay available at checkout</span>
              </div>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-card px-2 text-muted-foreground">or</span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full border-blue-500/50 hover:border-blue-500"
                onClick={() => handleDeposit("paypal")}
                disabled={stripeDepositMutation.isPending || paypalCreateMutation.isPending || !depositAmount}
                data-testid="button-deposit-paypal"
              >
                {paypalCreateMutation.isPending ? (
                  "Processing..."
                ) : (
                  <>
                    <SiPaypal className="w-4 h-4 mr-2 text-blue-500" />
                    Deposit with PayPal
                  </>
                )}
              </Button>

              <div className="flex items-center gap-2 text-xs text-muted-foreground pl-1">
                <SiVenmo className="w-3.5 h-3.5 text-blue-400" />
                <span>Venmo available in PayPal checkout</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 bg-card border-white/10">
        <CardHeader>
          <CardTitle className="text-white font-display flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {txLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-white/5 animate-pulse rounded-md" />
              ))}
            </div>
          ) : transactions && transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.slice(0, 10).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-md"
                  data-testid={`row-transaction-${tx.id}`}
                >
                  <div className="flex items-center gap-3">
                    {tx.type === "deposit" ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : tx.type === "withdrawal" ? (
                      <XCircle className="w-5 h-5 text-red-500" />
                    ) : (
                      <DollarSign className="w-5 h-5 text-primary" />
                    )}
                    <div>
                      <p className="text-white font-medium capitalize">{tx.type}</p>
                      <p className="text-muted-foreground text-sm">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold ${
                        tx.type === "deposit" ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {tx.type === "deposit" ? "+" : "-"}${(tx.amount / 100).toFixed(2)}
                    </span>
                    <Badge variant={tx.status === "completed" ? "default" : "secondary"}>
                      {tx.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No transactions yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
