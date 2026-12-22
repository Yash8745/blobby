const STEPS = [
  ["Send a brief", "What the product does, and who it is for."],
  ["Approve the script", "We write it. Nothing is made until you say yes."],
  ["The reel goes live", "On Instagram, with your link on the reel's own page here."],
  ["Get the results", "Views, watch time, shares and saves after 72 hours."],
];

export default function Steps() {
  return (
    <ol className="steps">
      {STEPS.map(([step, detail]) => (
        <li key={step}>
          <h3>{step}</h3>
          <p>{detail}</p>
        </li>
      ))}
    </ol>
  );
}
