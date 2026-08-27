import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { getSettings, updateSettings, uploadUpiQr } from "@/lib/settings.functions";

export function PaymentSettingsForm() {
  const queryClient = useQueryClient();
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | null>(null);

  const { data: settings } = useSuspenseQuery({
    queryKey: ["admin-settings"],
    queryFn: () => getSettings(),
  });

  const [upiId, setUpiId] = useState(settings.upi_id || "");

  const handleUpdateUpiId = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsUpdatingSettings(true);
      await updateSettings({
        data: {
          business_name: settings.business_name,
          business_phone: settings.business_phone,
          whatsapp_number: settings.whatsapp_number,
          business_email: settings.business_email || "",
          instagram_url: settings.instagram_url || "",
          upi_id: upiId,
          delivery_charge: settings.delivery_charge,
          free_delivery_above: settings.free_delivery_above,
        },
      });
      toast.success("UPI ID updated successfully");
      await queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update UPI ID");
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      if (event.target?.result) {
        const previewUrl = event.target.result as string;
        setQrPreviewUrl(previewUrl);

        try {
          setIsUploadingQr(true);
          const base64 = previewUrl.split(",")[1];
          await uploadUpiQr({ data: { base64, contentType: file.type } });
          toast.success("UPI QR code updated successfully");
          setQrPreviewUrl(null);
          await queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Failed to upload QR code");
          setQrPreviewUrl(null);
        } finally {
          setIsUploadingQr(false);
        }
      }
    };
    reader.readAsDataURL(file);
    e.currentTarget.value = "";
  };

  return (
    <div className="space-y-6">
      {/* UPI Settings */}
      <Card>
        <CardHeader>
          <CardTitle>UPI Payments</CardTitle>
          <CardDescription>Configure UPI payment options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleUpdateUpiId} className="space-y-4">
            <div>
              <Label htmlFor="upi_id">UPI ID</Label>
              <Input
                id="upi_id"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@bank"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Used for UPI payment requests
              </p>
            </div>

            <Button type="submit" disabled={isUpdatingSettings}>
              {isUpdatingSettings ? "Saving..." : "Save UPI ID"}
            </Button>
          </form>

          <div className="border-t border-border pt-4">
            <h4 className="font-medium mb-3">UPI QR Code</h4>
            {qrPreviewUrl ? (
              <div className="space-y-3">
                <img
                  src={qrPreviewUrl}
                  alt="UPI QR Code Preview"
                  className="max-w-xs rounded border border-border p-2"
                />
                <p className="text-sm text-muted-foreground">
                  {isUploadingQr ? "Uploading..." : "Preview - ready to upload"}
                </p>
              </div>
            ) : settings.upi_qr_url ? (
              <div className="space-y-3">
                <img
                  src={settings.upi_qr_url}
                  alt="UPI QR Code"
                  className="max-w-xs rounded border border-border p-2"
                />
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQrUpload}
                    disabled={isUploadingQr}
                    className="hidden"
                  />
                  <Button type="button" variant="outline" asChild className="cursor-pointer">
                    <span>Update QR Code</span>
                  </Button>
                </label>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-dashed border-border p-6 text-center">
                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm font-medium">Upload UPI QR Code</p>
                <p className="text-xs text-muted-foreground">
                  Customers will scan this for payments
                </p>
                <label className="mt-4 inline-block">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQrUpload}
                    disabled={isUploadingQr}
                    className="hidden"
                  />
                  <Button type="button" variant="outline" asChild className="cursor-pointer">
                    <span>{isUploadingQr ? "Uploading..." : "Select QR Code"}</span>
                  </Button>
                </label>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods Info */}
      <Card>
        <CardHeader>
          <CardTitle>Available Payment Methods</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3 rounded-lg bg-muted p-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-green-600" />
            <div className="flex-1">
              <p className="font-medium text-sm">Cash on Delivery (COD)</p>
              <p className="text-xs text-muted-foreground">Customers pay when order arrives</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg bg-muted p-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-green-600" />
            <div className="flex-1">
              <p className="font-medium text-sm">UPI QR Code</p>
              <p className="text-xs text-muted-foreground">Customers scan QR for payment</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg bg-muted p-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-green-600" />
            <div className="flex-1">
              <p className="font-medium text-sm">Razorpay</p>
              <p className="text-xs text-muted-foreground">Online payment gateway (configured separately)</p>
            </div>
          </div>

          <Alert>
            <AlertDescription className="text-xs">
              All payment methods are available. Customers can choose their preferred method at checkout.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
