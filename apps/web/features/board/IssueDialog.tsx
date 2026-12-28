"use client";

import { Field } from "@hopper/ui";
import { Alert, AlertTitle } from "@hopper/ui/components/alert";
import { Button } from "@hopper/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hopper/ui/components/dialog";
import { FieldGroup, FieldSet } from "@hopper/ui/components/field";
import { Input } from "@hopper/ui/components/input";
import { NativeSelect, NativeSelectOption } from "@hopper/ui/components/native-select";
import { Textarea } from "@hopper/ui/components/textarea";
import { CircleAlertIcon } from "lucide-react";
import { type SubmitEvent, useLayoutEffect, useRef, useState } from "react";
import { type ApiError, api, requestError } from "./api";
import { parseLabels, statuses } from "./logic";
import type { Issue, IssueFields } from "./types";

interface Props {
  issue?: Issue;
  onClose: () => void;
  onSave: (issue: Issue) => void;
  onDelete: (number: number) => void;
}

export function IssueDialog({ issue, onClose, onSave, onDelete }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const form = useRef<HTMLFormElement>(null);
  const initial = useRef<FormData>(null);
  const title = useRef<HTMLInputElement>(null);

  function captureForm(node: HTMLFormElement | null) {
    form.current = node;
    // The portal can mount after the dialog's first layout effect.
    if (node) initial.current ??= new FormData(node);
  }

  useLayoutEffect(() => {
    if (error) {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
    }
  }, [error]);

  function fieldError(field: keyof IssueFields) {
    return error?.field === field ? error.message : undefined;
  }

  function canDiscard() {
    if (!form.current || !initial.current) return true;
    const unchanged =
      JSON.stringify([...new FormData(form.current)]) === JSON.stringify([...initial.current]);
    return unchanged || window.confirm("Discard your changes?");
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const fields: IssueFields = {
      title: String(data.get("title")),
      description: String(data.get("description")),
      status: data.get("status") as IssueFields["status"],
      type: data.get("type") as IssueFields["type"],
      priority: data.get("priority") as IssueFields["priority"],
      labels: parseLabels(String(data.get("labels"))),
    };
    setBusy(true);
    setError(null);
    try {
      if (issue) {
        // Compare the displayed values because text inputs can normalize stored text.
        const changes = Object.fromEntries(
          Object.entries(fields).filter(([name]) => data.get(name) !== initial.current?.get(name)),
        );
        onSave(await api.update(issue.number, changes, { version: issue.updatedAt }));
      } else {
        onSave(await api.create(fields));
      }
    } catch (err) {
      setBusy(false);
      setError(requestError(err));
    }
  }

  async function remove() {
    if (!issue || busy || !window.confirm(`Delete HOP-${issue.number}? This cannot be undone.`))
      return;
    setBusy(true);
    setError(null);
    try {
      await api.delete(issue.number, issue.updatedAt);
      onDelete(issue.number);
    } catch (err) {
      setBusy(false);
      setError(requestError(err));
    }
  }

  return (
    <Dialog
      open
      disablePointerDismissal
      onOpenChange={(open) => {
        if (!open && !busy && canDiscard()) onClose();
      }}
    >
      <DialogContent
        aria-busy={busy}
        initialFocus={title}
        finalFocus={false}
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain p-4 sm:max-w-[52rem] sm:p-6"
      >
        <DialogHeader>
          <DialogTitle>{issue ? `HOP-${issue.number}` : "Create issue"}</DialogTitle>
        </DialogHeader>
        <form ref={captureForm} onSubmit={submit} className="flex min-w-0 flex-col gap-5">
          <FieldSet
            className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(15rem,35%)] md:gap-6"
            disabled={busy}
          >
            <FieldGroup className="min-w-0 gap-4">
              <Field label="Title" disabled={busy} error={fieldError("title")}>
                <Input ref={title} name="title" defaultValue={issue?.title} aria-required="true" />
              </Field>
              <Field label="Description" disabled={busy} error={fieldError("description")}>
                <Textarea
                  name="description"
                  rows={10}
                  defaultValue={issue?.description}
                  className="field-sizing-fixed h-32 resize-y md:h-auto"
                />
              </Field>
            </FieldGroup>
            <FieldGroup className="min-w-0 gap-4 rounded-2xl bg-muted p-4">
              <h3 className="font-semibold">Details</h3>
              <Field label="Status" disabled={busy} error={fieldError("status")}>
                <NativeSelect name="status" defaultValue={issue?.status ?? "todo"}>
                  {statuses.map(({ value, name }) => (
                    <NativeSelectOption key={value} value={value}>
                      {name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Type" disabled={busy} error={fieldError("type")}>
                <NativeSelect name="type" defaultValue={issue?.type ?? "task"}>
                  <NativeSelectOption value="task">Task</NativeSelectOption>
                  <NativeSelectOption value="bug">Bug</NativeSelectOption>
                  <NativeSelectOption value="story">Story</NativeSelectOption>
                </NativeSelect>
              </Field>
              <Field label="Priority" disabled={busy} error={fieldError("priority")}>
                <NativeSelect name="priority" defaultValue={issue?.priority ?? "medium"}>
                  <NativeSelectOption value="low">Low</NativeSelectOption>
                  <NativeSelectOption value="medium">Medium</NativeSelectOption>
                  <NativeSelectOption value="high">High</NativeSelectOption>
                </NativeSelect>
              </Field>
              <Field
                label="Labels"
                disabled={busy}
                hint="Separate labels with commas."
                error={fieldError("labels")}
              >
                <Input name="labels" defaultValue={issue?.labels.join(", ")} />
              </Field>
            </FieldGroup>
          </FieldSet>
          {error && !error.field && (
            <Alert variant="destructive" tabIndex={-1}>
              <CircleAlertIcon />
              <AlertTitle>{error.message}</AlertTitle>
            </Alert>
          )}
          <DialogFooter className="flex-col">
            {issue && (
              <Button
                type="button"
                variant="destructive"
                className="sm:mr-auto"
                onClick={remove}
                disabled={busy}
              >
                Delete issue
              </Button>
            )}
            <DialogClose disabled={busy} render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={busy}>
              {issue ? "Save changes" : "Create issue"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
