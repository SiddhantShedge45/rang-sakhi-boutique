import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StoreSettingsForm } from "@/components/StoreSettingsForm";
import { PaymentSettingsForm } from "@/components/PaymentSettingsForm";

export const Route = createFileRoute("/admin/settings/")({
  ssr: false,
  component: AdminSettings,
});

function AdminSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="mt-2 text-muted-foreground">Manage store configuration and payments</p>
      </div>

      <Tabs defaultValue="store" className="w-full">
        <TabsList>
          <TabsTrigger value="store">Store Settings</TabsTrigger>
          <TabsTrigger value="payment">Payment Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="store" className="mt-6">
          <StoreSettingsForm />
        </TabsContent>

        <TabsContent value="payment" className="mt-6">
          <PaymentSettingsForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
