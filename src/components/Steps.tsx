const STEPS = ["Send a brief", "Approve the script", "The reel goes live", "Results at 72 hours"];

export default function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}
