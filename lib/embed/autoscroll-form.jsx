// The autoscroll prompt's form: a scroll rate in seconds per page, and when the scrolling should stop. Every change
// is reported through onChange; nothing is reported on mount, so a re-render from the prompt's opening arguments
// never replaces a choice the user already made.
import { useEffect, useRef, useState } from "react";
import RateField from "embed/rate-field";
import StopConditionGroup from "embed/stop-condition-group";

// ------------------------------------------------------------------------------------------
// @desc The prompt's form.
// @param {object} props - { initialValue, onChange }: initialValue holds secondsPerPage, stopAfterMinutes,
//   stopCondition, promptToken and view; onChange receives the same shape after each change.
export default function AutoscrollForm({ initialValue, onChange }) {
  const [secondsPerPage, setSecondsPerPage] = useState(initialValue.secondsPerPage);
  const [stopAfterMinutes, setStopAfterMinutes] = useState(initialValue.stopAfterMinutes);
  const [stopCondition, setStopCondition] = useState(initialValue.stopCondition);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    onChange({ ...initialValue, secondsPerPage, stopAfterMinutes, stopCondition });
  }, [secondsPerPage, stopAfterMinutes, stopCondition]);

  return (
    <form className="autoscroll-form" onSubmit={ event => event.preventDefault() }>
      <div className="autoscroll-eyebrow">Autoscroll</div>
      <h2 className="autoscroll-heading">Scroll this note hands-free</h2>
      <RateField onChange={ setSecondsPerPage } secondsPerPage={ secondsPerPage } />
      <StopConditionGroup onStopAfterMinutesChange={ setStopAfterMinutes } onStopConditionChange={ setStopCondition }
        stopAfterMinutes={ stopAfterMinutes } stopCondition={ stopCondition } />
    </form>
  );
}
