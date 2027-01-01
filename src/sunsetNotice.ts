/**
 * Google Jules の終了を知らせる、一度だけの通知
 */
import * as vscode from "vscode";

export const SUNSET_NOTICE_KEY = "jules.sunsetNoticeShown";
export const SUNSET_ANNOUNCEMENT_URL = "https://jules.google/docs/changelog/";
export const SUNSET_NOTICE_MESSAGE =
  "Google Jules was scheduled to shut down on December 31, 2026. Jules Extension is no longer maintained, and you can uninstall it.";

const LEARN_MORE = "Learn More";

/**
 * Julesの終了を一度だけ通知する。通知の失敗で拡張機能の起動を妨げない。
 */
export async function showSunsetNoticeOnce(
  context: vscode.ExtensionContext,
): Promise<void> {
  try {
    if (context.globalState.get<boolean>(SUNSET_NOTICE_KEY) === true) {
      return;
    }
    // 通知が閉じられるまで待つ間に別ウィンドウで再表示されないよう、先に記録する
    await context.globalState.update(SUNSET_NOTICE_KEY, true);

    let selection: string | undefined;
    try {
      selection = await vscode.window.showWarningMessage(
        SUNSET_NOTICE_MESSAGE,
        LEARN_MORE,
      );
    } catch (error) {
      // 表示できなかった場合は、次回の起動で再試行する
      await context.globalState.update(SUNSET_NOTICE_KEY, undefined);
      throw error;
    }
    if (selection === LEARN_MORE) {
      await vscode.env.openExternal(vscode.Uri.parse(SUNSET_ANNOUNCEMENT_URL));
    }
  } catch (error) {
    console.error("Jules: Failed to show the sunset notice:", error);
  }
}
