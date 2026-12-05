import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "How the Did Today desk handles keyboard use, contrast, dark and light themes, and reduced motion.",
};

export default function AccessibilityPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0", maxWidth: "44rem" }}>
      <PageIntro
        kicker="Access"
        title="Read the ink, in either theme"
        lede="The apricot ground and the ink type are meant to stay readable, including when the theme is dark."
      />
      <p>
        A skip link is the first control on every page. It moves focus to the main content. Navigation links and
        buttons are reachable from the keyboard, and the focus ring uses the deep apricot ink.
      </p>
      <p>
        The theme toggle stores light or dark in local storage under didtoday-theme and sets data-theme on the
        document. Dark mode keeps the same words on a deeper ground so the type remains ink-on-apricot rather than a
        different product.
      </p>
      <p>
        Forms have visible labels. Errors are announced with role alert. Tables keep header cells. If you prefer less
        motion, the desk honors the reduced-motion setting and stops smooth scrolling.
      </p>
      <p>
        If a page is hard to use, write through the contact form. Include the page address and what you were trying
        to do. The office reads those messages on this install.
      </p>
    </div>
  );
}
