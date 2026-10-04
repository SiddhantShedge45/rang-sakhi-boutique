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
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
          Manage store configuration and payments
        </p>
      </div>

      <Tabs defaultValue="store" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:w-auto">
          <TabsTrigger value="store" className="min-h-9 text-xs sm:text-sm">
            Store Settings
          </TabsTrigger>
          <TabsTrigger value="payment" className="min-h-9 text-xs sm:text-sm">
            Payment Settings
          </TabsTrigger>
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
