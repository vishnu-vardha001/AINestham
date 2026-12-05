export default function Stepper({ t, step, unlocked, onStep }) {
  return (
    <div className="steps" role="list">
      {t.steps.map((label, index) => (
        <button
          key={label}
          type="button"
          role="listitem"
          className={step === index ? "on" : ""}
          disabled={index > unlocked}
          onClick={() => onStep(index)}
        >
          <i>{index + 1}</i>
          {label}
        </button>
      ))}
    </div>
  );
}
