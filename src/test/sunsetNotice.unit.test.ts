import * as assert from "assert";
import * as sinon from "sinon";
import * as vscode from "vscode";
import {
  showSunsetNoticeOnce,
  SUNSET_ANNOUNCEMENT_URL,
  SUNSET_NOTICE_KEY,
  SUNSET_NOTICE_MESSAGE,
} from "../sunsetNotice";

suite("sunsetNotice Unit Tests", () => {
  let sandbox: sinon.SinonSandbox;
  let state: Map<string, unknown>;
  let context: vscode.ExtensionContext;
  let warningStub: sinon.SinonStub;
  let openExternalStub: sinon.SinonStub;

  setup(() => {
    sandbox = sinon.createSandbox();
    state = new Map();
    context = {
      globalState: {
        get: (key: string) => state.get(key),
        update: async (key: string, value: unknown) => {
          state.set(key, value);
        },
      },
    } as unknown as vscode.ExtensionContext;
    warningStub = sandbox.stub(vscode.window, "showWarningMessage");
    openExternalStub = sandbox.stub(vscode.env, "openExternal").resolves(true);
  });

  teardown(() => {
    sandbox.restore();
  });

  test("初回だけ通知し、2回目以降は表示しないこと", async () => {
    warningStub.resolves(undefined);

    await showSunsetNoticeOnce(context);
    await showSunsetNoticeOnce(context);

    assert.strictEqual(warningStub.callCount, 1);
    assert.strictEqual(warningStub.firstCall.args[0], SUNSET_NOTICE_MESSAGE);
    assert.strictEqual(state.get(SUNSET_NOTICE_KEY), true);
    assert.strictEqual(openExternalStub.called, false);
  });

  test("Learn More を選ぶと公式の告知を開くこと", async () => {
    warningStub.resolves("Learn More");

    await showSunsetNoticeOnce(context);

    assert.strictEqual(openExternalStub.callCount, 1);
    assert.strictEqual(
      openExternalStub.firstCall.args[0].toString(),
      SUNSET_ANNOUNCEMENT_URL,
    );
  });

  test("表示に失敗しても例外を投げず、次回に再試行すること", async () => {
    warningStub.rejects(new Error("boom"));

    await assert.doesNotReject(() => showSunsetNoticeOnce(context));
    await showSunsetNoticeOnce(context);

    assert.strictEqual(warningStub.callCount, 2);
  });

  test("告知ページを開けなくても通知済みのままにすること", async () => {
    warningStub.resolves("Learn More");
    openExternalStub.rejects(new Error("boom"));

    await assert.doesNotReject(() => showSunsetNoticeOnce(context));

    assert.strictEqual(state.get(SUNSET_NOTICE_KEY), true);
  });
});
