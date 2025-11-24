import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  CreditCard,
  Download,
  Loader2,
  Building2,
  MapPin,
  Calendar,
  CheckCircle2,
  Receipt,
  Sparkles,
  XCircle,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import { paymentApi } from "../api/paymentApi";
import * as XLSX from "xlsx";
import { PortfolioItem } from "../api/models/portfolio.model";
import { portfolioApi } from "../api/portfolio-api";
import PaymentModal from "@/components/PaymentModal";
import { pdf } from "@react-pdf/renderer";
import ReceiptDocument from "../forms/ReceiptDocument";

// Payment Data Interfaces
export interface Payment {
  transaction_type: "advance" | "installment" | "balance_payment";
  order_id: string;
  amount: number;
  payment_date: string;
  due_date: string | null;
  payment_method: string;
  payment_status: "pending" | "completed" | "failed";
  installment_number: number;
  penalty_amount: number;
  rebate_amount: number;
  receipt_id: string;
}

export interface NextInstallment {
  installment_number: number;
  due_date: string;
  amount: number;
  paid_amount: number;
  extra_paid_amount: number;
  pending_amount: number;
  remaining_due: number;
  installment_status: "pending" | "paid" | "overdue" | "partial";
}

export interface PaymentData {
  unit_number: string;
  total_payments: number;
  payments: Payment[];
  next_installment?: NextInstallment;
}

const SipTracker = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const urlUnit = searchParams.get("unit");

  const [selectedUnit, setSelectedUnit] = useState("");
  const [portfolioData, setPortfolioData] = useState<PortfolioItem[]>([]);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllUnits, setShowAllUnits] = useState(false);

  // Payment modal states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedUnitForPayment, setSelectedUnitForPayment] =
    useState<PortfolioItem | null>(null);
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [loadingCustomerInfo, setLoadingCustomerInfo] = useState(false);

  // Constants for unit display
  const MAX_UNITS_VISIBLE = 3;

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  useEffect(() => {
    if (portfolioData.length > 0) {
      const unitToSelect = urlUnit || portfolioData[0]?.unit_number;
      if (
        unitToSelect &&
        portfolioData.some((unit) => unit.unit_number === unitToSelect)
      ) {
        setSelectedUnit(unitToSelect);
      } else if (portfolioData[0]) {
        setSelectedUnit(portfolioData[0].unit_number);
      }
    }
  }, [portfolioData, urlUnit]);

  useEffect(() => {
    if (selectedUnit) {
      fetchPaymentData(selectedUnit);
    }
  }, [selectedUnit]);

  const fetchPortfolioData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await portfolioApi.getPortfolio();
      const portfolio = response.data.portfolio || [];
      setPortfolioData(portfolio);
    } catch (err: any) {
      console.error("Error fetching portfolio data:", err);
      setError(err.message || "Failed to fetch portfolio data");
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentData = async (unitNumber: string) => {
    try {
      setLoading(true);
      const response = await paymentApi.getPaymentList({
        unit_number: unitNumber,
      });
      setPaymentData(response.data);
    } catch (err: any) {
      console.error("Error fetching payment data:", err);
      setError(err.message || "Failed to fetch payment data");
    } finally {
      setLoading(false);
    }
  };

  // Calculate single payment scheme data
  const getSinglePaymentData = () => {
    if (!currentUnit || !paymentData) return null;

    const totalPaid = calculateTotals().totalPaid;
    const remainingBalance = currentUnit.total_investment - totalPaid;

    if (remainingBalance <= 0) return null;

    // Find first payment date to calculate due date (90 days from first payment)
    const firstPayment = paymentData.payments
      ?.filter((p) => p.payment_status === "completed")
      ?.sort(
        (a, b) =>
          new Date(a.payment_date).getTime() -
          new Date(b.payment_date).getTime()
      )[0];

    if (!firstPayment) return null;

    const firstPaymentDate = new Date(firstPayment.payment_date);
    const dueDate = new Date(firstPaymentDate);
    dueDate.setDate(dueDate.getDate() + 90);

    return {
      remainingBalance,
      dueDate: dueDate.toISOString().split("T")[0],
      firstPaymentDate: firstPayment.payment_date,
    };
  };

  // Check if single payment is overdue
  const isSinglePaymentOverdue = (dueDate: string) => {
    return new Date() > new Date(dueDate);
  };

  const handleExport = () => {
    if (!paymentData?.payments?.length) return;

    const worksheetData = paymentData.payments.map((p, index) => ({
      "S.No": index + 1,
      "Transaction Type": getTransactionTypeText(p.transaction_type),
      "Installment #": p.installment_number || "-",
      Amount: p.amount,
      Penalty: p.penalty_amount,
      Rebate: p.rebate_amount,
      "Payment Date": formatDate(p.payment_date),
      "Due Date": formatDate(p.due_date || ""),
      Method: p.payment_method,
      Status: p.payment_status,
      "Receipt ID": p.receipt_id,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");
    XLSX.writeFile(workbook, `${paymentData.unit_number || "payments"}.xlsx`);
  };

  const handlePayNow = async (unit: PortfolioItem) => {
    setSelectedUnitForPayment(unit);
    setLoadingCustomerInfo(true);

    try {
      const response = await paymentApi.getCustomerInfo(unit.unit_number);
      const customerData = response.data;
      setCustomerInfo(customerData);
    } catch (err) {
      console.error("Error fetching customer info:", err);
      setCustomerInfo({
        customer_name: "",
        customer_email: "",
        customer_phone: "",
      });
    } finally {
      setLoadingCustomerInfo(false);
      setShowPaymentModal(true);
    }
  };

  const handleDownloadReceipt = async (orderId: string) => {
    try {
      const receiptData = await paymentApi.getReceipt(orderId);
      const blob = await pdf(<ReceiptDocument data={receiptData} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `receipt_${receiptData.receipt_id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Receipt Downloaded",
        description: `Receipt ${receiptData.receipt_id} downloaded successfully.`,
        duration: 3000,
      });
    } catch (err) {
      console.error("Error generating receipt:", err);
      toast({
        title: "Download Failed",
        description: "Failed to generate receipt. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    if (!amount) return "₹0";
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Not Available";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getTransactionTypeText = (type: string) => {
    switch (type) {
      case "advance":
        return "Advance Payment";
      case "installment":
        return "Monthly Installment";
      case "penalty":
        return "Penalty Payment";
      case "rebate":
        return "Rebate Adjustment";
      default:
        return type;
    }
  };

  const calculatePaymentProgress = () => {
    if (!paymentData || !selectedUnit) return 0;
    const unit = portfolioData.find((u) => u.unit_number === selectedUnit);
    if (!unit || !unit.total_investment) return 0;

    const totalPaid =
      paymentData.payments
        ?.filter((payment) => payment.payment_status === "completed")
        ?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
    return (totalPaid / unit.total_investment) * 100;
  };

  const calculateTotals = () => {
    if (!paymentData)
      return { totalRebates: 0, totalPenalties: 0, totalPaid: 0 };

    const totalRebates =
      paymentData.payments?.reduce(
        (sum, payment) => sum + (payment.rebate_amount || 0),
        0
      ) || 0;
    const totalPenalties =
      paymentData.payments?.reduce(
        (sum, payment) => sum + (payment.penalty_amount || 0),
        0
      ) || 0;
    const totalPaid =
      paymentData.payments
        ?.filter((payment) => payment.payment_status === "completed")
        ?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

    return { totalRebates, totalPenalties, totalPaid };
  };

  // Get visible units based on showAllUnits state
  const visibleUnits = showAllUnits
    ? portfolioData
    : portfolioData.slice(0, MAX_UNITS_VISIBLE);

  if (loading && !paymentData) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-20 pb-12">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-2 text-lg">Loading investment data...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-20 pb-12">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="text-center text-red-600">
              <p>Error: {error}</p>
              <Button onClick={fetchPortfolioData} className="mt-4">
                Retry
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!portfolioData.length) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-20 pb-12">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="text-center">
              <Building2 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No Investment Units Found
              </h3>
              <p className="text-muted-foreground">
                You haven't purchased any units yet. Explore our projects to get
                started.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentUnit = portfolioData.find((u) => u.unit_number === selectedUnit);
  const { totalRebates, totalPenalties, totalPaid } = calculateTotals();
  const progress = calculatePaymentProgress();
  const balanceAmount = currentUnit
    ? currentUnit.total_investment - totalPaid
    : 0;

  const isPaymentCompleted = currentUnit?.payment_status === "fully_paid";
  const isInstallmentScheme =
    currentUnit?.scheme?.scheme_type === "installment";
  const isSinglePaymentScheme =
    currentUnit?.scheme?.scheme_type === "single_payment";

  // Get single payment data
  const singlePaymentData = getSinglePaymentData();
  const isSinglePaymentOverdueFlag = singlePaymentData
    ? isSinglePaymentOverdue(singlePaymentData.dueDate)
    : false;

  // Get next payable amount for installment
  const getNextPayableAmount = () => {
    if (!paymentData?.next_installment) return 0;
    return (
      paymentData.next_installment.pending_amount ||
      paymentData.next_installment.amount
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Investment Tracker
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Track your installment payments, rebates, and penalties
            </p>
          </div>

          {/* Unit Selector */}
          <div className="mb-6 sm:mb-8">
            <label className="block text-sm font-medium text-muted-foreground mb-3">
              Select Booking ID
            </label>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {visibleUnits.map((unit) => (
                <button
                  key={unit.unit_id}
                  onClick={() => setSelectedUnit(unit.unit_number)}
                  className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg border transition-all text-sm sm:text-base ${
                    selectedUnit === unit.unit_number
                      ? "bg-primary/10 border-primary text-primary shadow-sm"
                      : "bg-card border-border text-card-foreground hover:bg-accent hover:border-accent-foreground/20"
                  }`}
                >
                  {unit.unit_number}
                </button>
              ))}

              {portfolioData.length > MAX_UNITS_VISIBLE && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllUnits(!showAllUnits)}
                  className="flex items-center gap-1"
                >
                  {showAllUnits ? "Show Less" : "View More"}
                </Button>
              )}
            </div>
          </div>

          {/* Summary Cards */}
          {currentUnit && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
              <Card className="border-0 shadow-md">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">
                        Total Amount
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-foreground">
                        {formatCurrency(currentUnit.total_investment)}
                      </p>
                    </div>
                    <Target className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">
                        Paid Amount
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-primary">
                        {formatCurrency(totalPaid)}
                      </p>
                    </div>
                    <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">
                        Balance
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-foreground">
                        {formatCurrency(balanceAmount)}
                      </p>
                    </div>
                    <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-secondary" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">
                        Progress
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-primary">
                        {progress.toFixed(1)}%
                      </p>
                    </div>
                    <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Content */}
          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Progress Section */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-md">
                <CardHeader className="border-b bg-card p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <CardTitle className="text-lg sm:text-xl text-card-foreground">
                      Payment Progress
                    </CardTitle>
                    {currentUnit && (
                      <Badge
                        variant={
                          currentUnit.payment_status === "fully_paid"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {currentUnit.payment_status === "fully_paid"
                          ? "Fully Paid"
                          : currentUnit.payment_status === "partially_paid"
                          ? "Payment Ongoing"
                          : currentUnit.payment_status === "advance_paid"
                          ? "Advance Paid"
                          : "Not Started"}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-6">
                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-foreground">
                          Overall Progress
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {paymentData?.total_payments || 0} payments
                        </span>
                      </div>
                      <Progress value={progress} className="h-3 sm:h-4 mb-4" />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{formatCurrency(totalPaid)} paid</span>
                        <span>
                          {formatCurrency(currentUnit?.total_investment)} total
                        </span>
                      </div>
                    </div>

                    {/* Next Payment - For Installment Schemes */}
                    {isInstallmentScheme &&
                      paymentData?.next_installment &&
                      !isPaymentCompleted && (
                        <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                            <div className="flex-1">
                              <p className="font-medium text-amber-800 mb-1 text-sm sm:text-base">
                                {paymentData.next_installment
                                  .installment_status === "overdue"
                                  ? "Payment Overdue"
                                  : "Next Payment Due"}
                              </p>
                              <p className="text-xs sm:text-sm text-amber-700">
                                Due:{" "}
                                {formatDate(
                                  paymentData.next_installment.due_date
                                )}
                              </p>
                              <p className="text-lg sm:text-xl font-bold text-amber-900 mt-2">
                                {formatCurrency(getNextPayableAmount())}
                              </p>
                              <div className="text-xs sm:text-sm text-amber-700 mt-1 space-y-1">
                                <p>
                                  Installment #
                                  {
                                    paymentData.next_installment
                                      .installment_number
                                  }
                                </p>
                                {paymentData.next_installment.paid_amount >
                                  0 && (
                                  <p>
                                    Already paid:{" "}
                                    {formatCurrency(
                                      paymentData.next_installment.paid_amount
                                    )}
                                  </p>
                                )}
                                {paymentData.next_installment
                                  .installment_status === "partial" && (
                                  <p className="font-medium">
                                    Partial payment received
                                  </p>
                                )}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              onClick={() =>
                                currentUnit && handlePayNow(currentUnit)
                              }
                              disabled={loadingCustomerInfo}
                              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600"
                            >
                              {loadingCustomerInfo ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <CreditCard className="w-4 h-4 mr-2" />
                              )}
                              Pay Now
                            </Button>
                          </div>
                        </div>
                      )}

                    {/* Balance Payment - For Single Payment Schemes */}
                    {isSinglePaymentScheme &&
                      singlePaymentData &&
                      !isPaymentCompleted && (
                        <div
                          className={`p-4 rounded-lg border ${
                            isSinglePaymentOverdueFlag
                              ? "bg-red-50 border-red-200"
                              : "bg-amber-50 border-amber-200"
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                            <div className="flex-1">
                              <p
                                className={`font-medium mb-1 text-sm sm:text-base ${
                                  isSinglePaymentOverdueFlag
                                    ? "text-red-800"
                                    : "text-amber-800"
                                }`}
                              >
                                {isSinglePaymentOverdueFlag
                                  ? "Balance Payment Overdue"
                                  : "Balance Payment Due"}
                              </p>
                              <p
                                className={`text-xs sm:text-sm ${
                                  isSinglePaymentOverdueFlag
                                    ? "text-red-700"
                                    : "text-amber-700"
                                }`}
                              >
                                Due by {formatDate(singlePaymentData.dueDate)}
                              </p>
                              <p
                                className={`text-lg sm:text-xl font-bold mt-2 ${
                                  isSinglePaymentOverdueFlag
                                    ? "text-red-900"
                                    : "text-amber-900"
                                }`}
                              >
                                {formatCurrency(
                                  singlePaymentData.remainingBalance
                                )}
                              </p>
                              <p
                                className={`text-xs sm:text-sm mt-1 ${
                                  isSinglePaymentOverdueFlag
                                    ? "text-red-700"
                                    : "text-amber-700"
                                }`}
                              >
                                Remaining balance (90 days from first payment)
                              </p>
                              {isSinglePaymentOverdueFlag && (
                                <p className="text-xs text-red-600 mt-2 font-medium">
                                  ⚠️ Please pay immediately to avoid penalties
                                </p>
                              )}
                            </div>
                            <Button
                              size="sm"
                              onClick={() =>
                                currentUnit && handlePayNow(currentUnit)
                              }
                              disabled={loadingCustomerInfo}
                              className={`w-full sm:w-auto ${
                                isSinglePaymentOverdueFlag
                                  ? "bg-red-600 hover:bg-red-700"
                                  : "bg-amber-500 hover:bg-amber-600"
                              }`}
                            >
                              {loadingCustomerInfo ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <CreditCard className="w-4 h-4 mr-2" />
                              )}
                              Pay Balance
                            </Button>
                          </div>
                        </div>
                      )}

                    {/* Payment Completed Message */}
                    {isPaymentCompleted && (
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-green-600" />
                          <div>
                            <p className="text-green-800 font-medium text-sm sm:text-base">
                              Payment Completed
                            </p>
                            <p className="text-green-700 text-xs sm:text-sm">
                              All payments have been successfully completed for
                              this unit.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Rebate & Penalties */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs sm:text-sm text-green-600 mb-1">
                              Total Rebates
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-green-800">
                              +{formatCurrency(totalRebates)}
                            </p>
                          </div>
                          <Award className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                        </div>
                      </div>

                      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs sm:text-sm text-red-600 mb-1">
                              Total Penalties
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-red-800">
                              {formatCurrency(totalPenalties)}
                            </p>
                          </div>
                          <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar Info */}
            <div className="space-y-6">
              {/* Compact Project Info - Minimal Version */}
              {currentUnit && (
                  <Card className="border-0 shadow-md">
                    <CardHeader className="border-b bg-card p-4 sm:p-6">
                      <CardTitle className="text-base sm:text-lg text-foreground flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-primary" />
                        Unit Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6">
                      <div className="space-y-4 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Project:</span>
                          <span className="font-medium text-right">{currentUnit.project.project_name}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Unit Area:</span>
                          <span className="font-medium">{currentUnit.total_area_sqft} sqft</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Scheme:</span>
                          <span className="font-medium text-right">{currentUnit.scheme.scheme_name}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">
                            {isInstallmentScheme ? 'Total Installments:' : 'Payment Type:'}
                          </span>
                          <span className="font-medium">
                            {isInstallmentScheme 
                              ? currentUnit.scheme.total_installments 
                              : 'Single Payment'
                            }
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              <Card className="border-0 shadow-md">
                <CardHeader className="border-b bg-card p-4 sm:p-6">
                  <CardTitle className="text-base sm:text-lg text-foreground">
                    Payment Rules
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Award className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          Early Payment Rebates
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Get rebates for paying before due date
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          Late Payment Penalty
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Penalties apply after due date
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CreditCard className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          Flexible Payments
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Pay monthly installment or custom amount
                        </p>
                      </div>
                    </div>
                    {isSinglePaymentScheme && (
                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            90-Day Balance Payment
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Complete payment within 90 days of first payment
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Payment History */}
          <div className="mt-6 sm:mt-8">
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-card p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg sm:text-xl text-foreground flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      Payment History
                    </CardTitle>
                    <CardDescription className="text-sm mt-1">
                      {paymentData?.total_payments || 0} total transactions
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleExport}>
                      <Download className="w-3 h-3 mr-1" />
                      Export
                    </Button>
                    <Badge variant="secondary">
                      ID: {paymentData?.unit_number || "N/A"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {paymentData?.payments && paymentData.payments.length > 0 ? (
                    <div className="divide-y divide-border/60">
                      {paymentData.payments
                        .slice()
                        .reverse()
                        .map((payment, index) => {
                          const isLatestPayment = index === 0;
                          const getStatusConfig = (status: string) => {
                            const config = {
                              completed: {
                                icon: CheckCircle2,
                                color: "text-green-600",
                                badge: "bg-green-100 text-green-800",
                              },
                              failed: {
                                icon: XCircle,
                                color: "text-red-600",
                                badge: "bg-red-100 text-red-800",
                              },
                              pending: {
                                icon: Clock,
                                color: "text-amber-600",
                                badge: "bg-amber-100 text-amber-800",
                              },
                            };
                            return (
                              config[status as keyof typeof config] ||
                              config.pending
                            );
                          };

                          const statusConfig = getStatusConfig(
                            payment.payment_status
                          );
                          const StatusIcon = statusConfig.icon;

                          return (
                            <div
                              key={payment.order_id}
                              className="p-4 transition-all duration-200 hover:bg-muted/30"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                  <div className="flex-shrink-0 mt-1">
                                    <StatusIcon
                                      className={`w-4 h-4 ${statusConfig.color}`}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                      <p className="font-semibold text-foreground text-sm sm:text-base">
                                        {getTransactionTypeText(
                                          payment.transaction_type
                                        )}
                                        {payment.installment_number > 0 &&
                                          ` #${payment.installment_number}`}
                                      </p>
                                      <Badge
                                        className={`text-xs ${statusConfig.badge}`}
                                      >
                                        {payment.payment_status}
                                      </Badge>
                                      {isLatestPayment && (
                                        <Badge className="bg-blue-100 text-blue-800 text-xs">
                                          <Sparkles className="w-3 h-3 mr-1" />
                                          Latest
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs text-muted-foreground">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {formatDate(payment.payment_date)}
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Receipt className="w-3 h-3" />
                                        Receipt: {payment.receipt_id}
                                      </div>
                                      <div className="flex items-center gap-1 capitalize">
                                        <CreditCard className="w-3 h-3" />
                                        {payment.payment_method?.replace(
                                          "_",
                                          " "
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4">
                                  <div className="text-right">
                                    <p className="font-bold text-lg">
                                      {formatCurrency(payment.amount)}
                                    </p>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleDownloadReceipt(payment.order_id)
                                    }
                                  >
                                    <Download className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <CreditCard className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
                      <p className="font-medium">
                        No payment history available
                      </p>
                      <p className="text-sm mt-1">
                        Your transactions will appear here
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedUnitForPayment && (
        <PaymentModal
          unit={selectedUnitForPayment}
          customerInfo={customerInfo}
          nextInstallment={paymentData?.next_installment}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedUnitForPayment(null);
            setCustomerInfo(null);
          }}
        />
      )}
    </div>
  );
};

export default SipTracker;
