import type { Metadata } from "next";
import { Disclaimer } from "@/components/disclaimer";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Did Today files sentences and a week count. It does not score a body and it does not give medical advice.",
};

export default function DisclaimerPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Disclaimer"
        title="A record, not a judgment"
        lede="Read this before you treat a week slip as anything other than a count of notes."
      />
      <Disclaimer />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Carried the groceries and walked to the stop are examples of notes. They are not prescriptions. The filed
          line “4 notes this week” means four notes were dated inside Monday through Sunday. It does not mean a day
          was better or worse than another day.
        </p>
        <p>
          Did Today does not score a body. It does not diagnose, treat, or monitor a condition. A clinician makes any
          medical judgment. If you are in danger, contact local emergency services rather than this desk.
        </p>
      </div>
    </div>
  );
}
