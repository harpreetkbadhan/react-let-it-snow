import Link from "next/link";

const SCRIPT_LINE = `<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js" defer></script>`;

export const metadata = { title: "Install react-let-it-snow" };

export default function InstallPage() {
  return (
    <main className="install-page">
      <h1>Add snow to your site</h1>
      <p className="note">
        Pick the one that fits. <Link href="/">← Back to the demo</Link>
      </p>

      <h2>Next.js: one command</h2>
      <p>Run in your project folder. It installs the package and adds the snow to your layout.</p>
      <pre>npx react-let-it-snow init</pre>
      <p className="note">Undo any time with <code>npx react-let-it-snow remove</code>.</p>

      <h2>React or Next.js: one line</h2>
      <pre>{`npm install react-let-it-snow

import { LetItSnow } from "react-let-it-snow";

<LetItSnow />   // inside <body>`}</pre>

      <h2>Any website (WordPress, Shopify, plain HTML)</h2>
      <p>Paste before <code>&lt;/body&gt;</code>. No build step.</p>
      <pre>{SCRIPT_LINE}</pre>
      <p className="note">Available from version 0.6.</p>

      <h2>Options</h2>
      <pre>{`<LetItSnow season="december" />      // only in December
<LetItSnow count={60} />             // calmer
<LetItSnow santa={false} />          // no sleigh
<LetItSnow controls="bar" />         // full button row instead of the ❄ menu`}</pre>
    </main>
  );
}
