// The scroll rate, in seconds per page: a slider for quick picks beside a number field for exact or larger values.
import { MAXIMUM_SECONDS_PER_PAGE, MINIMUM_SECONDS_PER_PAGE, SLIDER_MAXIMUM_SECONDS_PER_PAGE } from "constants/autoscroll";
import NumberField from "embed/number-field";

// ------------------------------------------------------------------------------------------
// @desc Words describing how fast a rate reads, shown under the slider.
// @param {number} secondsPerPage - The rate
// @returns {string}
export function paceDescriptionFromSecondsPerPage(secondsPerPage) {
  if (secondsPerPage < 10) return "Skimming";
  if (secondsPerPage < 30) return "Brisk reading";
  if (secondsPerPage < 75) return "Comfortable reading";
  return "Slow, careful reading";
}

// ------------------------------------------------------------------------------------------
// @desc Seconds-per-page field.
// @param {object} props - { onChange, secondsPerPage }
export default function RateField({ onChange, secondsPerPage }) {
  const sliderValue = Math.min(secondsPerPage, SLIDER_MAXIMUM_SECONDS_PER_PAGE);
  return (
    <fieldset className="autoscroll-section">
      <legend className="autoscroll-section-title">Scroll rate</legend>
      <div className="autoscroll-rate-row">
        <input aria-label="Seconds per page" className="autoscroll-slider" max={ SLIDER_MAXIMUM_SECONDS_PER_PAGE }
          min={ MINIMUM_SECONDS_PER_PAGE } onInput={ event => onChange(Number(event.target.value)) } type="range"
          value={ sliderValue } />
        <NumberField ariaLabel="Seconds per page" maximum={ MAXIMUM_SECONDS_PER_PAGE } minimum={ MINIMUM_SECONDS_PER_PAGE }
          onChange={ onChange } value={ secondsPerPage } />
        <span className="autoscroll-unit">seconds per page</span>
      </div>
      <p className="autoscroll-hint">{ paceDescriptionFromSecondsPerPage(secondsPerPage) }</p>
    </fieldset>
  );
}
