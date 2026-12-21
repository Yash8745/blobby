const QUESTIONS = [
  ["How long is a reel?", "30 seconds or less."],
  ["Who writes it?", "We do. You approve the script."],
  ["Can I see results?", "Yes: views, watch time, shares and saves at 72 hours."],
  ["What does it cost?", "On request until our numbers are public."],
];

export default function Faq({ questions = QUESTIONS }: { questions?: string[][] }) {
  return (
    <div className="faq">
      {questions.map(([question, answer]) => (
        <div key={question}>
          <h3>{question}</h3>
          <p>{answer}</p>
        </div>
      ))}
    </div>
  );
}
