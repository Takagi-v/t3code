import { describe, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import "~/index.css";
import { render } from "../../../test/render";
import { __resetClientSettingsPersistenceForTests } from "../../hooks/useSettings";
import * as environments from "../../state/environments";
import { SidebarChromeFooter } from "../sidebar/SidebarChrome";
import { SidebarProvider } from "../ui/sidebar";
import { SidebarUtilityItemsRow } from "./SidebarUtilityItemsRow";

vi.mock("../../state/environments", { spy: true });

function setup() {
  const key = "t3code:client-settings:v1";
  const previous = localStorage.getItem(key);
  __resetClientSettingsPersistenceForTests();
  localStorage.removeItem(key);
  return {
    [Symbol.dispose]: () => {
      __resetClientSettingsPersistenceForTests();
      if (previous === null) localStorage.removeItem(key);
      else localStorage.setItem(key, previous);
    },
  };
}

function SettingsAndFooter() {
  return (
    <SidebarProvider>
      <SidebarUtilityItemsRow />
      <SidebarChromeFooter />
    </SidebarProvider>
  );
}

function shortcutLabels(container: HTMLElement) {
  return [...container.querySelectorAll("[data-sidebar=footer] [data-sidebar=menu-button]")].map(
    (shortcut) => shortcut.getAttribute("aria-label"),
  );
}

describe("Sidebar shortcuts", () => {
  it("applies saved visibility and order to the footer and restores the defaults", async () => {
    using _storage = setup();
    using _issues = vi.spyOn(environments, "useIssuesSupported").mockReturnValue(true);
    using _pullRequests = vi.spyOn(environments, "usePullRequestsSupported").mockReturnValue(true);
    await using screen = await render(<SettingsAndFooter />);
    const dialog = page.getByRole("dialog", { name: "Sidebar shortcuts" });

    await expect.element(screen.getByRole("button", { name: "Issues", exact: true })).toBeVisible();
    expect(shortcutLabels(screen.container)).toEqual([
      "Settings",
      "Pull requests",
      "Issues",
      "Usage",
    ]);

    await userEvent.click(screen.getByRole("button", { name: "Customize sidebar shortcuts" }));
    await userEvent.click(dialog.getByRole("switch", { name: "Show Issues in the sidebar" }));
    await userEvent.click(dialog.getByRole("button", { name: "Move Usage up" }));
    await userEvent.click(dialog.getByRole("button", { name: "Move Usage up" }));
    await userEvent.click(dialog.getByRole("button", { name: "Done" }));
    expect(shortcutLabels(screen.container)).toEqual(["Settings", "Usage", "Pull requests"]);

    await screen.unmount();
    __resetClientSettingsPersistenceForTests();
    await using reopened = await render(<SettingsAndFooter />);
    const customize = reopened.getByRole("button", { name: "Customize sidebar shortcuts" });
    await expect.element(customize).toBeEnabled();
    expect(shortcutLabels(reopened.container)).toEqual(["Settings", "Usage", "Pull requests"]);

    await userEvent.click(customize);
    await userEvent.click(dialog.getByRole("button", { name: "Reset to default" }));
    await userEvent.click(dialog.getByRole("button", { name: "Done" }));
    expect(shortcutLabels(reopened.container)).toEqual([
      "Settings",
      "Pull requests",
      "Issues",
      "Usage",
    ]);
  });
});
