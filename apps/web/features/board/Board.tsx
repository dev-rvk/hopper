"use client";

import { BoardColumn, Button, IssueCard } from "@hopper/ui";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, requestError } from "./api";
import styles from "./Board.module.css";
import { IssueDialog } from "./IssueDialog";
import { columns } from "./logic";
import type { Issue, Status } from "./types";

export function Board() {
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Issue | "new" | null>(null);
  const [dragging, setDragging] = useState<Issue | null>(null);
  const [target, setTarget] = useState<Status | null>(null);
  const [moving, setMoving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    let active = true;
    api.list().then(
      (items) => {
        if (active) setIssues(items);
      },
      (err) => {
        if (active) setError(requestError(err).message);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useLayoutEffect(() => {
    // Closing a native dialog restores focus unless the original card moved or was deleted.
    if (wasOpen.current && !editing && document.activeElement === document.body) {
      heading.current?.focus();
    }
    wasOpen.current = Boolean(editing);
  }, [editing]);

  function endDrag() {
    setDragging(null);
    setTarget(null);
  }

  async function move(status: Status) {
    endDrag();
    if (!issues || !dragging || dragging.status === status || moving) return;
    setError("");
    setMoving(true);
    const replace = (card: Issue) => issues.map((i) => (i.number === card.number ? card : i));
    setIssues(replace({ ...dragging, status }));
    try {
      setIssues(replace(await api.update(dragging.number, { status })));
    } catch (err) {
      setIssues(issues);
      setError(requestError(err).message);
    } finally {
      setMoving(false);
    }
  }

  function open(issue: Issue | "new") {
    setError("");
    setEditing(issue);
  }

  return (
    <>
      <header className={styles.bar}>
        <div className={styles.brand}>
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
            <path fill="currentColor" d="M1 6h26v3H1zM3 11h22l-9 10v4l-4 2v-6z" />
            <path fill="currentColor" d="M9 4Q11 0 15 0Q14 4 9 4M16 4Q18 1 21 2Q20 5 16 4" />
          </svg>
          Hopper
        </div>
        <Button disabled={!issues || moving} onClick={() => open("new")}>
          Create issue
        </Button>
      </header>
      <main className={styles.main}>
        <h1 ref={heading} tabIndex={-1}>
          Board
        </h1>
        {error && <p role="alert">{error}</p>}
        {!issues && !error && <p role="status">Loading issues…</p>}
        {!issues && error && (
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Retry
          </Button>
        )}
        {issues?.length === 0 && <p role="status">No issues yet. Create the first one.</p>}
        {issues && (
          // biome-ignore lint/a11y/noNoninteractiveTabindex: Empty columns still need keyboard scrolling.
          <section className={styles.columns} aria-label="Board columns" tabIndex={0}>
            {columns(issues).map(({ value, name, cards }) => {
              const canDrop = dragging && dragging.status !== value;
              return (
                <BoardColumn
                  key={value}
                  title={name}
                  count={cards.length}
                  dropTarget={target === value}
                  onDragOver={() => setTarget(canDrop ? value : null)}
                  onDragLeave={() => setTarget(null)}
                  onDrop={canDrop ? () => move(value) : undefined}
                >
                  {cards.map((issue) => (
                    <IssueCard
                      key={issue.number}
                      issue={issue}
                      disabled={moving}
                      onOpen={() => open(issue)}
                      onDragStart={() => setDragging(issue)}
                      onDragEnd={endDrag}
                    />
                  ))}
                </BoardColumn>
              );
            })}
          </section>
        )}
        {editing && issues && (
          <IssueDialog
            issue={editing === "new" ? undefined : editing}
            onClose={() => setEditing(null)}
            onSave={(saved) => {
              setIssues([...issues.filter((i) => i.number !== saved.number), saved]);
              setEditing(null);
            }}
            onDelete={(number) => {
              setIssues(issues.filter((i) => i.number !== number));
              setEditing(null);
            }}
          />
        )}
      </main>
    </>
  );
}
