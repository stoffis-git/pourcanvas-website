import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SeoHead } from "@/components/SeoHead";

const UPDATED = "December 9, 2026";

const ext = (href: string, label: string) => (
  <a href={href} rel="noopener" className="underline">
    {label}
  </a>
);

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mt-10 font-display text-xl font-semibold text-foreground">{children}</h2>
);
const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-muted-foreground">{children}</p>;

const PrivacyPage = () => (
  <>
    <SeoHead
      title="Privacy Policy | PourCanvas"
      description="What data PourCanvas collects, how Google AdSense uses cookies to show ads, and how to opt out of personalized advertising."
      canonical="/privacy"
    />
    <Header />
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-3xl font-semibold text-foreground">Privacy Policy</h1>
      <p className="mt-2 text-xs text-muted-foreground">Last updated: {UPDATED}</p>

      <P>
        PourCanvas (pourcanvas.com) publishes free calculators and guides. You can use the whole site without an
        account, and we do not ask for your name or email. This page explains what data is processed when you visit.
      </P>

      <H2>Calculators</H2>
      <P>
        All calculators run in your browser. The sizes, materials and other values you enter are not sent to us.
        Inputs can appear in the page URL so that you can share a result.
      </P>

      <H2>Hosting and delivery</H2>
      <P>
        The site is hosted by Vercel, and images are delivered through Cloudflare. Like any web server, they process
        your IP address, browser type and the requested page to deliver the site and protect it from abuse. These
        logs are not used to identify you.
      </P>

      <H2>Analytics</H2>
      <P>
        We measure traffic with Umami and Ahrefs Web Analytics. Neither sets cookies. They record aggregated data
        such as pages viewed, referring site, country and device type, plus anonymous tool events (for example,
        "calculator used"). They do not record what you enter.
      </P>

      <H2>Advertising (Google AdSense)</H2>
      <P>
        We show ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based
        on your prior visits to this website or other websites. Google's use of advertising cookies enables it and
        its partners to serve ads to you based on your visits to this site and/or other sites on the Internet.
        Third-party vendors and ad networks may also place and read cookies or use web beacons, device identifiers
        and your IP address to show, measure and limit the frequency of ads.
      </P>
      <P>
        You can opt out of personalized advertising in Google's{" "}
        {ext("https://myadcenter.google.com/", "My Ad Center")}. You can opt out of other vendors' use of cookies
        for personalized advertising at {ext("https://optout.aboutads.info/", "aboutads.info")} (US) or{" "}
        {ext("https://www.youronlinechoices.eu/", "youronlinechoices.eu")} (EU). Learn{" "}
        {ext(
          "https://policies.google.com/technologies/partner-sites",
          "how Google uses information from sites that use its services",
        )}
        .
      </P>
      <P>
        Visitors in the European Economic Area, the UK and Switzerland are asked for consent through Google's consent
        message before personalized ads are shown, and can change that choice at any time with the privacy settings
        link the message adds to the page. Without consent, Google shows non-personalized or limited ads. Visitors
        in US states with privacy laws can opt out of the sale or sharing of their personal information through the
        same messaging.
      </P>

      <H2>Your rights</H2>
      <P>
        Depending on where you live (for example under the GDPR or US state privacy laws), you have the right to
        access, correct or delete your personal data, to object to or restrict its processing, and to complain to a
        data protection authority. Because we do not keep personal data that identifies you, most requests concern
        the advertising cookies above, which you control through the opt-out links and the consent message.
      </P>

      <H2>Changes</H2>
      <P>We update this page when the services we use change. The date at the top shows the latest version.</P>
    </main>
    <Footer />
  </>
);

export default PrivacyPage;
