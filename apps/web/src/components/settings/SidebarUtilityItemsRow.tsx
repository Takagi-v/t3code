import { arrayMove } from "@dnd-kit/sortable";
import { T, useGT } from "gt-react";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { useRef } from "react";

import {
  getClientSettings,
  updateClientSettings,
  useClientSettings,
  useClientSettingsHydrated,
} from "../../hooks/useSettings";
import {
  isDefaultSidebarUtilityItems,
  resolveSidebarUtilityItems,
  storeSidebarUtilityItems,
  useSidebarUtilityLabels,
} from "../sidebar/sidebarUtilityItems";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Switch } from "../ui/switch";
import { SettingsRow } from "./settingsLayout";
import { useSearchableSetting } from "./settingsSearch";

type UtilityItems = ReturnType<typeof resolveSidebarUtilityItems>;

function updateItems(update: (items: UtilityItems) => UtilityItems) {
  const { sidebarUtilityItems } = getClientSettings();
  void updateClientSettings({
    sidebarUtilityItems: storeSidebarUtilityItems(
      sidebarUtilityItems,
      update(resolveSidebarUtilityItems(sidebarUtilityItems)),
    ),
  });
}

export function SidebarUtilityItemsRow() {
  const gt = useGT();
  const searchableSetting = useSearchableSetting();
  const labels = useSidebarUtilityLabels();
  const saved = useClientSettings((settings) => settings.sidebarUtilityItems);
  const hydrated = useClientSettingsHydrated();
  const items = resolveSidebarUtilityItems(saved);
  const doneRef = useRef<HTMLButtonElement>(null);

  return (
    <SettingsRow
      {...searchableSetting("sidebar-utility-items")}
      description={gt("Show, hide, or reorder the shortcuts at the bottom of the sidebar.")}
      devicePreference
      control={
        <Dialog>
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full sm:w-40"
                aria-label={gt("Customize sidebar shortcuts")}
                disabled={!hydrated}
              />
            }
          >
            <T>Customize</T>
          </DialogTrigger>
          <DialogPopup>
            <DialogHeader>
              <DialogTitle>
                <T>Sidebar shortcuts</T>
              </DialogTitle>
              <DialogDescription>
                <T>Show, hide, or reorder the shortcuts at the bottom of the sidebar.</T>
              </DialogDescription>
            </DialogHeader>
            <DialogPanel>
              <ol className="divide-y divide-border/60 rounded-lg border border-border/60">
                {items.map(({ id, visible }, index) => {
                  const label = labels[id];
                  const move = (steps: number) => {
                    updateItems((current) => {
                      const from = current.findIndex((item) => item.id === id);
                      const to = from + steps;
                      return to >= 0 && to < current.length
                        ? arrayMove(current, from, to)
                        : current;
                    });
                  };

                  return (
                    <li key={id} className="flex items-center gap-2 px-3 py-2">
                      <span className="min-w-0 flex-1 text-sm break-words">{label}</span>
                      <Switch
                        aria-label={gt("Show {shortcut} in the sidebar", { shortcut: label })}
                        checked={visible}
                        onCheckedChange={(checked) =>
                          updateItems((current) =>
                            current.map((item) =>
                              item.id === id ? { ...item, visible: checked } : item,
                            ),
                          )
                        }
                        size="sm"
                      />
                      <div className="flex shrink-0 items-center gap-0.5">
                        <Button
                          aria-label={gt("Move {shortcut} up", { shortcut: label })}
                          disabled={index === 0}
                          onClick={() => move(-1)}
                          size="icon-sm"
                          type="button"
                          variant="ghost"
                        >
                          <ArrowUpIcon aria-hidden />
                        </Button>
                        <Button
                          aria-label={gt("Move {shortcut} down", { shortcut: label })}
                          disabled={index === items.length - 1}
                          onClick={() => move(1)}
                          size="icon-sm"
                          type="button"
                          variant="ghost"
                        >
                          <ArrowDownIcon aria-hidden />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </DialogPanel>
            <DialogFooter variant="bare">
              <Button
                type="button"
                variant="ghost"
                disabled={isDefaultSidebarUtilityItems(items)}
                onClick={() => {
                  updateItems(() => resolveSidebarUtilityItems([]));
                  doneRef.current?.focus();
                }}
              >
                <T>Reset to default</T>
              </Button>
              <DialogClose render={<Button ref={doneRef} type="button" />}>
                <T>Done</T>
              </DialogClose>
            </DialogFooter>
          </DialogPopup>
        </Dialog>
      }
    />
  );
}
