import { EXAM } from '../study';

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>How to use this</h2>
          <button className="btn" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <p>
          Security+ rarely asks "what is X". It asks you to pick X over a neighbour that sounds
          almost identical, under a clock. Everything here is built around that, so it is drills
          and scenarios rather than a textbook with a quiz stapled on.
        </p>

        <h3>Where to start</h3>
        <ol>
          <li>
            <b>Drills</b>, specifically <b>Confusion Pairs</b> on Mixed. It is the fastest way to
            find out which terms you only half know. Ten minutes tells you a lot.
          </li>
          <li>
            <b>Quiz</b> on Easy to warm up definitions, then Medium for the scenario wording the
            real exam uses.
          </li>
          <li>
            <b>PBQs</b> once the vocabulary is solid. They come first on the real exam, they are
            worth more than a multiple choice item, and they eat your clock.
          </li>
          <li>
            <b>Exam Sim</b> when you are close. Timed, no backtracking, scored by domain.
          </li>
        </ol>

        <h3>When you get something wrong</h3>
        <p>
          You get the reason, then a <b>Review the topic</b> button. That opens a card with the
          one-line definition, the specific trap the exam is fishing for, and a link straight into
          Professor Messer's free lecture for that objective. He is the reason a lot of people
          pass this exam.
        </p>

        <h3>Keyboard</h3>
        <p>
          In the quiz, <b>1</b> to <b>4</b> pick an answer and <b>Enter</b> moves on.{' '}
          <b>Escape</b> closes the topic card. Every screen has its own link, so you can bookmark
          a drill and jump straight back to it.
        </p>

        <h3>The fine print</h3>
        <p>
          This covers <b>{EXAM.code}</b>, the current version of the exam. Nothing here needs an
          account and nothing is stored on a server. Your progress lives in this browser only, so
          it does not follow you to another device.
        </p>
        <p>
          The exam simulation's pass line is a raw percentage. The real exam scores{' '}
          {EXAM.scaledPass} out of {EXAM.scaledMax} on a scale that is not a percentage, so no
          practice tool can predict your actual scaled score. Use it to find weak domains, not to
          decide whether you are ready.
        </p>
      </div>
    </div>
  );
}
