import { useEffect, useState, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

/** Khalti: pidx, status, amount, purchase_order_id. eSewa: data=base64 (or provider=esewa&failed=1) */
const CONFIRM_TIMEOUT_MS = 20000;

export default function PaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"pending" | "success" | "failed">(
    "pending"
  );
  const confirmedRef = useRef(false);
  const provider = searchParams.get("provider");

  useEffect(() => {
    if (confirmedRef.current) return;

    // eSewa failure redirect (failure_url is .../return?failed=1)
    if (searchParams.get("failed") === "1") {
      setStatus("failed");
      toast.error("Payment was not completed or was canceled.");
      return;
    }

    // eSewa success: "data" param. eSewa appends ?data= so URL can be ?provider=esewa?data=base64 (malformed);
    // then "data" is not a separate param - it's inside provider value as "esewa?data=base64"
    let esewaData = searchParams.get("data");
    if (!esewaData && provider?.includes("?data=")) {
      esewaData = provider.split("?data=")[1] ?? null;
    }
    if (esewaData) {
      try {
        const normalized = esewaData
          .replace(/-/g, "+")
          .replace(/_/g, "/")
          .replace(/\s/g, "");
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
        const parts = transactionUuid?.split("-") ?? [];
        const kind = parts[1]; // "course" or "bundle"
        const id = parts[2]; // course_id or bundle_id
        if (!id || totalAmount == null || isNaN(totalAmount)) {
          setStatus("failed");
          toast.error("Invalid return data.");
          return;
        }
        confirmedRef.current = true;

        const isBundle = kind === "bundle";
        const confirmPromise = isBundle
          ? api.post("/payment/esewa/bundle/confirm", {
              transaction_uuid: transactionUuid,
              bundle_id: Number(id),
              total_amount: totalAmount,
            })
          : api.post("/payment/esewa/confirm", {
              transaction_uuid: transactionUuid,
              course_id: Number(id),
              total_amount: totalAmount,
            });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("timeout")), CONFIRM_TIMEOUT_MS)
        );

        Promise.race([confirmPromise, timeoutPromise])
          .then(() => {
            setStatus("success");
            toast.success(
              isBundle
                ? "Bundle purchased! You are now enrolled in all courses."
                : "Payment successful. You are now enrolled!"
            );
          })
          .catch((err) => {
            setStatus("failed");
            if (err?.message === "timeout") {
              toast.error(
                "Verification timed out. Check My Courses or try again."
              );
            } else {
              const isFull = err?.response?.status === 409;
              toast.error(
                isFull
                  ? "Course(s) full. Maximum number of students reached. Your payment will be refunded per policy."
                  : err?.response?.data?.message ||
                      "Payment confirmation failed."
              );
            }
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
    const amount =
      searchParams.get("amount") || searchParams.get("total_amount");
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
    const kind = parts[0];
    const courseId =
      kind === "edu" && parts[1] === "course" ? parts[2] : undefined;
    const bundleId = kind === "bundle" ? parts[1] : undefined;
    if ((!courseId && !bundleId) || !amount) {
      setStatus("failed");
      toast.error("Invalid return data.");
      return;
    }

    confirmedRef.current = true;
    const confirmPromise = courseId
      ? api.post("/payment/khalti/confirm", {
          pidx,
          course_id: Number(courseId),
          amount: Number(amount),
        })
      : api.post("/payment/khalti/bundle/confirm", {
          pidx,
          bundle_id: Number(bundleId),
          amount: Number(amount),
        });
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), CONFIRM_TIMEOUT_MS)
    );

    Promise.race([confirmPromise, timeoutPromise])
      .then(() => {
        setStatus("success");
        toast.success(
          courseId
            ? "Payment successful. You are now enrolled!"
            : "Payment successful. You are now enrolled in bundle courses!"
        );
      })
      .catch((err) => {
        setStatus("failed");
        if (err?.message === "timeout") {
          toast.error("Verification timed out. Check My Courses or try again.");
        } else {
          const isFull = err?.response?.status === 409;
          toast.error(
            isFull
              ? "Course is full. Maximum number of students reached. Your payment will be refunded per policy."
              : err?.response?.data?.message || "Payment confirmation failed."
          );
        }
      });
  }, [searchParams, provider]);

  return (
    <div className="container max-w-md mx-auto py-12 px-4">
      <Card>
        <CardHeader className="text-center">
          <h1 className="text-xl font-semibold">
            {status === "pending" && "Confirming payment..."}
            {status === "success" && "Payment successful"}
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
                You have been enrolled in the course. Start learning from My
                Courses.
              </p>
              <Button asChild>
                <Link to="/dashboard/student/my-courses">Go to My Courses</Link>
              </Button>
            </>
          )}
          {status === "failed" && (
            <>
              <p className="text-muted-foreground text-sm">
                Your payment could not be completed or was canceled. You have
                not been charged.
              </p>
              <Button asChild variant="outline">
                <Link to="/dashboard/student/courses">Browse courses</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
