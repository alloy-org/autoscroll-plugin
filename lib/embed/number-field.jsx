// A number input that lets the user type freely (including clearing it), reporting a value only when what they
// typed is a number in range, and snapping back to the last good value on blur.
import { useEffect, useState } from "react";

// ------------------------------------------------------------------------------------------
// @desc Bounded number input.
// @param {object} props - { ariaLabel, maximum, minimum, onChange, step, value }
export default function NumberField({ ariaLabel, maximum, minimum, onChange, step = 1, value }) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    if (Number(text) !== value) setText(String(value));
  }, [value]);

  // ------------------------------------------------------------------------------------------
  // @desc Keep the typed text, and report it when it is an in-range number.
  function handleInput(event) {
    const typedText = event.target.value;
    setText(typedText);
    const typedNumber = Number(typedText);
    if (typedText !== "" && Number.isFinite(typedNumber) && typedNumber >= minimum && typedNumber <= maximum) {
      onChange(typedNumber);
    }
  }

  return (
    <input aria-label={ ariaLabel } className="autoscroll-number" max={ maximum } min={ minimum }
      onBlur={ () => setText(String(value)) } onInput={ handleInput } step={ step } type="number" value={ text } />
  );
}
