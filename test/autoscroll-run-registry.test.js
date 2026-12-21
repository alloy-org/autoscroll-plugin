import { HEARTBEAT_TIMEOUT_MILLISECONDS } from "constants/autoscroll";
import { beginAutoscrollRun, endAutoscrollRun, heartbeatFromReader, isAutoscrollRunning, requestAutoscrollStop
} from "autoscroll/autoscroll-run-registry";

describe("autoscroll run registry", () => {
  afterEach(() => endAutoscrollRun("run-1"));

  it("counts a run as active only while heartbeats keep arriving", () => {
    beginAutoscrollRun("run-1", 1000);
    expect(isAutoscrollRunning(1000 + HEARTBEAT_TIMEOUT_MILLISECONDS)).toBe(true);
    expect(isAutoscrollRunning(1001 + HEARTBEAT_TIMEOUT_MILLISECONDS)).toBe(false);
    expect(heartbeatFromReader({ progress: 0.5, runToken: "run-1" }, 50000)).toEqual({ stop: false });
    expect(isAutoscrollRunning(50000 + HEARTBEAT_TIMEOUT_MILLISECONDS)).toBe(true);
  });

  it("tells the reader to stop on its next heartbeat after a stop request", () => {
    beginAutoscrollRun("run-1");
    expect(requestAutoscrollStop()).toBe(true);
    expect(isAutoscrollRunning()).toBe(false);
    expect(heartbeatFromReader({ runToken: "run-1" })).toEqual({ stop: true });
    expect(requestAutoscrollStop()).toBe(false);
  });

  it("stops an older reader once a newer run begins", () => {
    beginAutoscrollRun("run-0");
    beginAutoscrollRun("run-1");
    expect(heartbeatFromReader({ runToken: "run-0" })).toEqual({ stop: true });
    expect(heartbeatFromReader({ runToken: "run-1" })).toEqual({ stop: false });
  });

  it("ends when the reader reports it finished", () => {
    beginAutoscrollRun("run-1");
    endAutoscrollRun("run-1");
    expect(isAutoscrollRunning()).toBe(false);
  });
});
