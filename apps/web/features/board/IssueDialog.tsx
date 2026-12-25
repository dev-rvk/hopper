import { Button, Dialog, Field } from "@hopper/ui";
import { type SubmitEvent, useLayoutEffect, useRef, useState } from "react";
import { type ApiError, api, requestError } from "./api";
import styles from "./IssueDialog.module.css";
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

  useLayoutEffect(() => {
    if (form.current) initial.current = new FormData(form.current);
  }, []);

  useLayoutEffect(() => {
    if (error) {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
    }
  }, [error]);

  function fieldError(field: keyof IssueFields) {
    return error?.field === field ? error.message : undefined;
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
        onSave(await api.update(issue.number, changes));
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
      await api.delete(issue.number);
      onDelete(issue.number);
    } catch (err) {
      setBusy(false);
      setError(requestError(err));
    }
  }

  return (
    <Dialog title={issue ? `HOP-${issue.number}` : "Create issue"} onClose={onClose} busy={busy}>
      <form ref={form} onSubmit={submit}>
        <fieldset className={styles.fields} disabled={busy}>
          <div className={styles.content}>
            <Field label="Title" error={fieldError("title")}>
              <input name="title" defaultValue={issue?.title} aria-required="true" />
            </Field>
            <Field label="Description" error={fieldError("description")}>
              <textarea name="description" rows={10} defaultValue={issue?.description} />
            </Field>
          </div>
          <div className={styles.details}>
            <h3>Details</h3>
            <Field label="Status" error={fieldError("status")}>
              <select name="status" defaultValue={issue?.status ?? "todo"}>
                {statuses.map(({ value, name }) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Type" error={fieldError("type")}>
              <select name="type" defaultValue={issue?.type ?? "task"}>
                <option value="task">Task</option>
                <option value="bug">Bug</option>
                <option value="story">Story</option>
              </select>
            </Field>
            <Field label="Priority" error={fieldError("priority")}>
              <select name="priority" defaultValue={issue?.priority ?? "medium"}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </Field>
            <Field label="Labels" hint="Separate labels with commas." error={fieldError("labels")}>
              <input name="labels" defaultValue={issue?.labels.join(", ")} />
            </Field>
          </div>
        </fieldset>
        {error && !error.field && (
          <p role="alert" tabIndex={-1} className={styles.error}>
            {error.message}
          </p>
        )}
        <div className={styles.actions}>
          {issue && (
            <Button variant="danger" onClick={remove} disabled={busy}>
              Delete issue
            </Button>
          )}
          <Button className={styles.cancel} variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {issue ? "Save changes" : "Create issue"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
