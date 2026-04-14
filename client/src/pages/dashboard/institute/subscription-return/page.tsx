import { useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

const CONFIRM_TIMEOUT_MS = 20000;

export default function InstituteSubscriptionReturnPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"pending" | "success" | "failed">("pending");
  const confirmedRef = useRef(false);

  useEffect(() => {
    if (confirmedRef.current) return;

    if (searchParams.get("failed") === "1") {
      setStatus("failed");
      toast.error("Payment was not completed or was canceled.");
      return;
    }

    // eSewa success: data param (base64)
    let esewaData = searchParams.get("data");
    const provider = searchParams.get("provider");
    if (!esewaData && provider?.includes("?data=")) {
      esewaData = provider.split("?data=")[1] ?? null;
    }
    if (esewaData) {
      try {
        const normalized = esewaData.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "");
        const decoded = JSON.parse(atob(normalized)) as {
          status?: string;
          transaction_uuid?: string;
          total_amount?: number | string;
        };
        if (decoded.status !== "COMPLETE") {
          setStatus("failed");
          toast.error("Payment was not completed.");
          return;
        }
        const transactionUuid = decoded.transaction_uuid;
        const totalAmount =
          typeof decoded.total_amount === "string"
            ? parseFloat(String(decoded.total_amount).replace(/,/g, ""))
            : Number(decoded.total_amount);
        if (!transactionUuid || totalAmount == null || isNaN(totalAmount)) {
          setStatus("failed");
          toast.error("Invalid return data.");
          return;
        }
        confirmedRef.current = true;
        const confirmPromise = api.post("/subscription/esewa/confirm", {
          transaction_uuid: transactionUuid,
          total_amount: totalAmount,
        });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("timeout")), CONFIRM_TIMEOUT_MS)
        );
        Promise.race([confirmPromise, timeoutPromise])
          .then(() => {
            setStatus("success");
            toast.success("Subscription activated!");
          })
          .catch((err) => {
            setStatus("failed");
            toast.error(err?.response?.data?.message || "Confirmation failed.");
          });
      } catch {
        setStatus("failed");
        toast.error("Invalid return data.");
      }
      return;
    }

    // Khalti: pidx, status, amount, purchase_order_id
    const pidx = searchParams.get("pidx");
    const khaltiStatus = searchParams.get("status");
    const amount = searchParams.get("amount") || searchParams.get("total_amount");
    const purchaseOrderId = searchParams.get("purchase_order_id");

    if (!pidx) {
      setStatus("failed");
      return;
    }
    if (khaltiStatus !== "Completed") {
      setStatus("failed");
      toast.error("Payment was not completed or was canceled.");
      return;
    }
    const parts = purchaseOrderId?.split("_") ?? [];
    if (parts[0] !== "sub" || !parts[1] || !amount) {
      setStatus("failed");
      toast.error("Invalid return data.");
      return;
    }
    confirmedRef.current = true;
    const confirmPromise = api.post("/subscription/khalti/confirm", {
      pidx,
      purchase_order_id: purchaseOrderId,
      amount: Number(amount),
    });
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), CONFIRM_TIMEOUT_MS)
    );
    Promise.race([confirmPromise, timeoutPromise])
      .then(() => {
        setStatus("success");
        toast.success("Subscription activated!");
      })
      .catch((err) => {
        setStatus("failed");
        toast.error(err?.response?.data?.message || "Confirmation failed.");
      });
  }, [searchParams]);

  return (
    <div className="container max-w-md mx-auto py-12 px-4">
      <Card>
        <CardHeader className="text-center">
          <h1 className="text-xl font-semibold">
            {status === "pending" && "Confirming payment..."}
            {status === "success" && "Subscription activated"}
            {status === "failed" && "Payment failed"}
          </h1>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          {status === "pending" && (
            <p className="text-muted-foreground text-sm">
              Please wait while we verify your payment.
            </p>
          )}
          {status === "success" && (
            <>
              <p className="text-muted-foreground text-sm">
                Your institute subscription is now active. You can use all features.
              </p>
              <Button asChild>
                <Link to="/dashboard/institute">Go to Dashboard</Link>
              </Button>
            </>
          )}
          {status === "failed" && (
            <>
              <p className="text-muted-foreground text-sm">
                Your payment could not be completed or was canceled.
              </p>
              <Button asChild variant="outline">
                <Link to="/dashboard/institute">Back to Dashboard</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
