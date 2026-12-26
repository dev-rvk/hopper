"use client";

import { BoardColumn, IssueCard } from "@hopper/ui";
import { Alert, AlertTitle } from "@hopper/ui/components/alert";
import { Button } from "@hopper/ui/components/button";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@hopper/ui/components/empty";
import { CircleAlertIcon, InboxIcon, PlusIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, requestError } from "./api";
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
  const opener = useRef<HTMLElement>(null);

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
    if (!editing && opener.current) {
      // A moved or deleted card no longer has its original DOM node.
      (opener.current.isConnected ? opener.current : heading.current)?.focus();
      opener.current = null;
    }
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
      const signal = AbortSignal.timeout(10_000);
      setIssues(replace(await api.update(dragging.number, { status }, { signal })));
    } catch (err) {
      setIssues(issues);
      setError(requestError(err).message);
    } finally {
      setMoving(false);
    }
  }

  function open(issue: Issue | "new", trigger: HTMLElement) {
    opener.current = trigger;
    setError("");
    setEditing(issue);
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <svg className="size-7 text-primary" viewBox="0 0 28 28" aria-hidden="true">
            <path fill="currentColor" d="M1 6h26v3H1zM3 11h22l-9 10v4l-4 2v-6z" />
            <path fill="currentColor" d="M9 4Q11 0 15 0Q14 4 9 4M16 4Q18 1 21 2Q20 5 16 4" />
          </svg>
          Hopper
        </div>
        <Button disabled={!issues || moving} onClick={(event) => open("new", event.currentTarget)}>
          <PlusIcon data-icon="inline-start" />
          Create issue
        </Button>
      </header>
      <main className="flex flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <h1 ref={heading} tabIndex={-1} className="w-fit text-2xl font-semibold tracking-tight">
          Board
        </h1>
        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{error}</AlertTitle>
          </Alert>
        )}
        {!issues && !error && (
          <p role="status" className="text-sm text-chart-3">
            Loading issues…
          </p>
        )}
        {!issues && error && (
          <Button
            className="self-start"
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        )}
        {issues?.length === 0 && (
          <Empty role="status" className="p-4">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <InboxIcon />
              </EmptyMedia>
              <EmptyTitle>No issues yet. Create the first one.</EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}
        {issues && (
          <section
            className="grid min-h-[calc(100svh-10rem)] min-w-0 grid-cols-[repeat(4,minmax(16rem,1fr))] gap-4 overflow-x-auto rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Board columns"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: Empty columns still need keyboard scrolling.
            tabIndex={0}
          >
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
                      onOpen={(trigger) => open(issue, trigger)}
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
