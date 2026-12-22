export default function Faq({ questions }: { questions: string[][] }) {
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
