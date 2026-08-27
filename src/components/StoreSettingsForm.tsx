import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { getSettings, updateSettings } from "@/lib/settings.functions";

export function StoreSettingsForm() {
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: settings } = useSuspenseQuery({
    queryKey: ["admin-settings"],
    queryFn: () => getSettings(),
  });

  const [form, setForm] = useState({
    business_name: settings.business_name,
    business_phone: settings.business_phone,
    whatsapp_number: settings.whatsapp_number,
    business_email: settings.business_email || "",
    instagram_url: settings.instagram_url || "",
    delivery_charge: settings.delivery_charge,
    free_delivery_above: settings.free_delivery_above,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await updateSettings(form);
      toast.success("Settings updated successfully");
      await queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update settings");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="business_name">Business Name</Label>
              <Input
                id="business_name"
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="business_phone">Business Phone</Label>
              <Input
                id="business_phone"
                value={form.business_phone}
                onChange={(e) => setForm({ ...form, business_phone: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="whatsapp_number">WhatsApp Number</Label>
              <Input
                id="whatsapp_number"
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="91xxxxxxxxxx"
              />
            </div>

            <div>
              <Label htmlFor="business_email">Business Email</Label>
              <Input
                id="business_email"
                type="email"
                value={form.business_email}
                onChange={(e) => setForm({ ...form, business_email: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="instagram_url">Instagram URL</Label>
              <Input
                id="instagram_url"
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                placeholder="https://instagram.com/..."
              />
            </div>

            <div>
              <Label htmlFor="delivery_charge">Delivery Charge (₹)</Label>
              <Input
                id="delivery_charge"
                type="number"
                min="0"
                step="0.01"
                value={form.delivery_charge}
                onChange={(e) => setForm({ ...form, delivery_charge: Number(e.target.value) })}
              />
            </div>

            <div>
              <Label htmlFor="free_delivery_above">Free Delivery Above (₹)</Label>
              <Input
                id="free_delivery_above"
                type="number"
                min="0"
                step="0.01"
                value={form.free_delivery_above}
                onChange={(e) =>
                  setForm({ ...form, free_delivery_above: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
