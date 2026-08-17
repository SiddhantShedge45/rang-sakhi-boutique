import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Instagram, MessageCircle, Phone } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendEnquiry } from "@/lib/orders.functions";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Rang Sakhi — WhatsApp, Call or Message" },
      {
        name: "description",
        content:
          "Get in touch with Rang Sakhi for handmade products, Goan dresses and custom blouse stitching. WhatsApp, call or send us an enquiry.",
      },
      { property: "og:title", content: "Contact Rang Sakhi" },
      { property: "og:description", content: "WhatsApp, call or send an enquiry to Rang Sakhi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const submit = useServerFn(sendEnquiry);
  const [sending, setSending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSending(true);
    try {
      await submit({
        data: {
          name: String(data.get("name") ?? ""),
          phone: String(data.get("phone") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        },
      });
      toast.success("Thank you! We will get back to you soon.");
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Layout>
      <section className="container-page py-8">
        <h1 className="font-display text-3xl text-primary md:text-4xl">Contact Us</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We usually reply on WhatsApp within a few hours.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Button asChild variant="whatsapp" size="lg" className="w-full">
            <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer noopener">
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full">
            <a href={SITE.phoneHref}>
              <Phone className="h-5 w-5" /> Call {SITE.phone}
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full">
            <a href={SITE.instagramUrl} target="_blank" rel="noreferrer noopener">
              <Instagram className="h-5 w-5" /> Instagram
            </a>
          </Button>
        </div>

        <form
          onSubmit={onSubmit}
          className="mt-6 max-w-lg space-y-4 rounded-xl border border-border bg-card p-4"
        >
          <div>
            <Label htmlFor="name">Your name</Label>
            <Input id="name" name="name" required maxLength={80} className="mt-1.5 h-12" />
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required
              inputMode="tel"
              className="mt-1.5 h-12"
            />
          </div>
          <div>
            <Label htmlFor="email">Email (optional)</Label>
            <Input id="email" name="email" type="email" maxLength={160} className="mt-1.5 h-12" />
          </div>
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              name="message"
              required
              maxLength={1000}
              rows={4}
              className="mt-1.5"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={sending}>
            {sending ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </section>
    </Layout>
  );
}
