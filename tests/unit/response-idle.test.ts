/** Typed input waits for the previous answer to end; that wait must be event-driven. */

import { describe, expect, test } from "bun:test";
import { Config } from "../../src/config";
import { Assistant, type Response } from "../../src/harness/assistant";

function response(): Response {
  return {
    userText: "ciao",
    tUserDone: 0,
    controller: new AbortController(),
    task: null,
    spoken: [],
    fullText: "",
    audioStarted: false,
    generationDone: true,
    historyIndex: null,
    userIndex: null,
    tFirstToken: null,
    denied: new Map(),
    gateAllowed: new Set(),
    gateFailed: false,
    tainted: false,
  };
}

describe("waitForIdle", () => {
  test("returns immediately when there is no response", async () => {
    const a = new Assistant(new Config(), null, "null");
    await a.waitForIdle(); // must not hang
    expect(a.resp).toBeNull();
  });

  test("wakes when a response finishes", async () => {
    const a = new Assistant(new Config(), null, "null");
    const r = response();
    a.resp = r;
    let woke = false;
    const idle = a.waitForIdle().then(() => {
      woke = true;
    });
    await Bun.sleep(1);
    expect(woke).toBe(false);
    a.finishResponse(r);
    await idle;
    expect(woke).toBe(true);
    expect(a.resp).toBeNull();
  });

  test("wakes when a response is cancelled", async () => {
    const a = new Assistant(new Config(), null, "null");
    Object.assign(a, { player: { flush: () => {} } }); // cancelResponse stops playback
    const r = response();
    a.resp = r;
    const idle = a.waitForIdle();
    a.cancelResponse(true);
    await idle;
    expect(a.resp).toBeNull();
  });
});
