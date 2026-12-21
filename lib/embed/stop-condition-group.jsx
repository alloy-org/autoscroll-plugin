// The radio group choosing when autoscroll stops. The minutes option carries its own number field, enabled only
// while that option is chosen.
import { MAXIMUM_STOP_AFTER_MINUTES, MINIMUM_STOP_AFTER_MINUTES, STOP_CONDITION_OPTIONS, STOP_CONDITIONS
} from "constants/autoscroll";
import NumberField from "embed/number-field";

// ------------------------------------------------------------------------------------------
// @desc Stop-condition radio group.
// @param {object} props - { onStopAfterMinutesChange, onStopConditionChange, stopAfterMinutes, stopCondition }
export default function StopConditionGroup({ onStopAfterMinutesChange, onStopConditionChange, stopAfterMinutes,
    stopCondition }) {
  return (
    <fieldset className="autoscroll-section" role="radiogroup">
      <legend className="autoscroll-section-title">Stop scrolling</legend>
      { STOP_CONDITION_OPTIONS.map(option => {
        const isChosen = option.value === stopCondition;
        return (
          <label className={ `autoscroll-option${ isChosen ? " is-chosen" : "" }` } key={ option.value }>
            <input checked={ isChosen } name="autoscroll-stop-condition" onChange={ () => onStopConditionChange(option.value) }
              type="radio" value={ option.value } />
            <span className="autoscroll-option-body">
              <span className="autoscroll-option-label">{ option.label }</span>
              <span className="autoscroll-option-description">{ option.description }</span>
              { option.value === STOP_CONDITIONS.MINUTES && (
                <span className="autoscroll-minutes-row">
                  After
                  <NumberField ariaLabel="Minutes" maximum={ MAXIMUM_STOP_AFTER_MINUTES } minimum={ MINIMUM_STOP_AFTER_MINUTES }
                    onChange={ minutes => { onStopAfterMinutesChange(minutes); onStopConditionChange(option.value); } }
                    value={ stopAfterMinutes } />
                  minutes
                </span>
              ) }
            </span>
          </label>
        );
      }) }
    </fieldset>
  );
}
