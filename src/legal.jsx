import { Link } from './ui.jsx';
import { SITE } from './config.jsx';

const Doc = ({ title, children }) => (
  <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
    <nav aria-label="Breadcrumb" className="text-sm text-ink3"><Link to="/" className="underline-offset-4 hover:underline">Home</Link> <span aria-hidden="true">/</span> <span className="text-ink2">{title}</span></nav>
    <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">{title}</h1>
    <p className="mt-2 text-sm text-ink3">Last updated {SITE.updated}</p>
    <div className="mt-8 space-y-4 leading-relaxed text-ink2 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4">{children}</div>
  </article>
);
const H = ({ children }) => <h2>{children}</h2>;

function About() {
  return <Doc title="About ToolSphere">
    <p>ToolSphere is a collection of 30 browser-based calculators, text and developer utilities, image tools, generators, date tools, and currency tools.</p>
    <H>How it is built</H>
    <p>Calculations, text utilities, image processing, and generators run in your browser. The currency tools request reference rates from the configured Frankfurter API. ToolSphere does not receive your entered amounts or selected files.</p>
    <H>What it does not do</H>
    <ul>
      <li>It does not provide financial, medical, tax or legal advice. Check results and assumptions before relying on them.</li>
    </ul>
    <H>Limits you may notice</H>
    <p>Reference exchange rates may not be real-time, and results may depend on the values and assumptions you provide. If something looks wrong, <Link to="/contact">tell us</Link>.</p>
  </Doc>;
}

function Contact() {
  return <Doc title="Contact">
    <p>There is no contact form, because the site has no server to receive one. Email is the way to reach us.</p>
    <p><a href={`mailto:${SITE.contactEmail}?subject=ToolSphere`}>{SITE.contactEmail}</a></p>
    <p>For a bug report, please include the tool name, what you entered (without anything private), what you expected, and your browser and device. We cannot recover anything you typed, because we never receive it.</p>
  </Doc>;
}

function Privacy() {
  return <Doc title="Privacy policy">
    <p>Most tool processing stays in your browser. This page describes the limited data sent for currency-rate lookups.</p>
    <H>What stays in your browser</H>
    <p>Calculations, entered amounts, text, developer inputs, and selected images are processed locally and are not submitted to a ToolSphere server. Generated outputs remain in your browser unless you choose to copy or download them.</p>
    <H>Currency rate requests</H>
    <p>The currency converter and exchange-rate table send the selected currency codes and optional date to the API configured by the site operator (Frankfurter by default). The amount being converted is calculated locally and is not sent. The rate provider may process requests under its own privacy policy.</p>
    <H>What is saved on your device</H>
    <p>Tool inputs are not saved by ToolSphere. Favorites and recent-tool controls are not enabled.</p>
    <H>Hosting</H>
    <p>The site is served by a static host. Like most hosts, it may keep standard server logs (such as IP address and requested page). Check your host's privacy information for details.</p>
    <H>Analytics and advertising</H>
    <p>{SITE.adsEnabled ? 'This site shows ads, which may use cookies. See the cookie policy.' : 'At the time of the last update, ToolSphere does not run analytics and does not show ads. If that changes, this page and the cookie policy will be updated before the change goes live.'}</p>
    <H>Children</H>
    <p>The site is a general-purpose utility site and is not directed at children.</p>
    <H>Your choices</H>
    <p>You can use every tool without giving any personal information. Contact us at <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> with privacy questions.</p>
  </Doc>;
}

function Terms() {
  return <Doc title="Terms of use">
    <p>By using ToolSphere you agree to these terms. If you do not agree, please do not use the site.</p>
    <H>Use of the tools</H>
    <p>The tools are provided for general reference. Do not use the site to break the law, harm others, or overload the hosting service.</p>
    <H>No warranty</H>
    <p>The previews are provided "as is" and "as available". We do not promise that they are error-free, complete, or suitable for a particular purpose.</p>
    <H>Limit of liability</H>
    <p>To the extent the law allows, ToolSphere and its operators are not liable for losses arising from use of the tools or from reliance on their results. Nothing in these terms limits liability that cannot be limited by law.</p>
    <H>Your content</H>
    <p>Inputs and selected files are processed locally in your browser. Currency codes and optional dates are sent to the configured rate provider when you use a currency tool.</p>
    <H>Changes</H>
    <p>We may update these terms. The date above shows when they last changed. Continued use means you accept the current version.</p>
  </Doc>;
}

function Disclaimer() {
  return <Doc title="Disclaimer">
    <H>General</H>
    <p>ToolSphere provides information and calculators for general use. Results may contain errors or depend on assumptions you must check.</p>
    <H>Calculations</H>
    <p>Calculators provide general-purpose estimates, not financial, tax, health or legal advice. Verify results independently.</p>
    <H>Health</H>
    <p>BMI is a screening measure, not a diagnosis. Adult categories may not apply to children or every individual.</p>
    <H>Security tools</H>
    <p>Decoding a JWT does not verify its signature or make its claims trustworthy. Base64 is not encryption.</p>
    <H>Third-party links</H>
    <p>If the site links to other sites, we are not responsible for their content.</p>
  </Doc>;
}

function Affiliate() {
  return <Doc title="Affiliate disclosure">
    <p>At the time of the last update, ToolSphere does not contain any affiliate links and earns no commission from recommendations.</p>
    <p>If affiliate links are added in future, they will be labelled clearly where they appear (for example "affiliate link"), and this page will explain how they work. If you buy through such a link, the site may earn a commission at no extra cost to you. Recommendations will be limited to products or services relevant to the tool on the page, and a commission will never change a calculation result.</p>
  </Doc>;
}

function Cookies() {
  return <Doc title="Cookie policy">
    <H>Cookies</H>
    <p>ToolSphere does not set cookies of its own.</p>
    <H>Local storage</H>
    <p>This design preview does not use local storage.</p>
    <H>Third parties</H>
    <p>{SITE.adsEnabled ? 'Advertising partners may set cookies or use similar technologies to show and measure ads. Where the law requires it, you will be asked for consent first.' : 'No advertising or analytics technologies are in use at the time of the last update. If advertising is added, third-party vendors such as Google may use cookies to show ads, this page will be updated first, and where required by law you will be asked for consent.'}</p>
  </Doc>;
}

export const LEGAL = {
  about: { title: 'About', desc: 'What ToolSphere is, how it works, and what its tools cannot do.', Page: About },
  contact: { title: 'Contact', desc: 'How to reach ToolSphere by email.', Page: Contact },
  'privacy-policy': { title: 'Privacy policy', desc: 'How ToolSphere processes tool inputs locally and requests currency reference rates.', Page: Privacy },
  terms: { title: 'Terms of use', desc: 'Terms for using ToolSphere.', Page: Terms },
  disclaimer: { title: 'Disclaimer', desc: 'Accuracy, financial, health and third-party service disclaimers for ToolSphere.', Page: Disclaimer },
  'affiliate-disclosure': { title: 'Affiliate disclosure', desc: 'How ToolSphere treats affiliate links.', Page: Affiliate },
  'cookie-policy': { title: 'Cookie policy', desc: 'Cookies and local storage used by ToolSphere.', Page: Cookies },
};
