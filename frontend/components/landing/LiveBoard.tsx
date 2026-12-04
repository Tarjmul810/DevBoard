"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";

interface Task {
  id: string;
  title: string;
  priority: "Low" | "Medium" | "High";
  assignee: string;
  status: "todo" | "in_progress" | "in_review" | "done";
}

const INITIAL_TASKS: Task[] = [
  { id: "1", title: "Verify emails", priority: "High", assignee: "T", status: "todo" },
  { id: "2", title: "Draft notes", priority: "Low", assignee: "A", status: "todo" },
  { id: "3", title: "Fix invite flow", priority: "Medium", assignee: "A", status: "in_progress" },
  { id: "4", title: "CSV export", priority: "Medium", assignee: "T", status: "in_progress" },
  { id: "5", title: "Refresh sessions", priority: "High", assignee: "M", status: "in_progress" },
  { id: "6", title: "Track errors", priority: "Low", assignee: "T", status: "done" },
  { id: "7", title: "Onboarding", priority: "Medium", assignee: "A", status: "done" },
  { id: "8", title: "Image CDN", priority: "Low", assignee: "M", status: "done" },
];

const COLUMNS: { id: "todo" | "in_progress" | "in_review" | "done"; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "in_progress", label: "In progress" },
  { id: "in_review", label: "In review" },
  { id: "done", label: "Done" },
];

function PriorityPill({ priority }: { priority: "Low" | "Medium" | "High" }) {
  return (
    <span className="text-xs font-medium" style={{      color: priority === "Low" ? "#4ade80" : priority === "Medium" ? "#fb923c" : "#f87171"
    }}>
      {priority}
    </span>
  );
}

export function LiveBoard() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 10);
    return () => clearTimeout(timer);
  }, []);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId as Task["status"];

    setTasks((prev) => {
      const updated = [...prev];
      const taskIndex = updated.findIndex((t) => t.id === draggableId);
      if (taskIndex === -1) return prev;

      const [movedTask] = updated.splice(taskIndex, 1);
      movedTask.status = newStatus;

      const colTasks = updated.filter((t) => t.status === newStatus);
      colTasks.splice(destination.index, 0, movedTask);

      const otherTasks = updated.filter((t) => t.status !== newStatus);
      return [...otherTasks, ...colTasks];
    });
  };

  if (!isMounted) {
    return <div className="w-full h-[500px] bg-[color:var(--bg)]" />;
  }

  return (
    <div className="w-full bg-[color:var(--surface)] rounded-xl border border-[color:var(--border)] overflow-hidden text-left shadow-xl">
      {/* Window Header */}
      <div className="px-5 py-3 border-b border-[color:var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-mono text-[color:var(--muted)] tracking-tight">sprint-v1</span>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto snap-x">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.id);

            return (
              <Droppable key={col.id} droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="bg-[color:var(--bg)] rounded-lg p-3 border border-[color:var(--border)] flex flex-col gap-3 min-w-[260px] transition-colors duration-200"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[13px] font-medium text-[color:var(--text)]">
                        {col.label}
                      </span>
                      <span className="text-[11px] font-mono text-[color:var(--muted)]">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2.5 min-h-[220px]">
                      {columnTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="p-3.5 rounded-lg bg-[color:var(--card)] border border-[color:var(--border)] flex flex-col gap-3 transition-all duration-200 cursor-grab hover:border-[color:var(--border-strong)] active:cursor-grabbing min-w-0"
                              style={{
                                ...provided.draggableProps.style,
                                boxShadow: snapshot.isDragging ? "0 20px 40px -10px rgba(0,0,0,0.8), 0 0 0 1px rgba(124,58,237,0.3)" : "none"
                              }}
                            >
                              <p className="text-sm text-[color:var(--text)] font-medium leading-normal break-words overflow-wrap-anywhere">
                                {task.title}
                              </p>

                              <div className="flex items-center justify-between pt-1">
                                <PriorityPill priority={task.priority} />
                                <div
                                  className="w-6 h-6 rounded-full bg-[color:var(--surface)] border border-[color:var(--border)] text-[color:var(--text)] text-[10px] font-bold flex items-center justify-center shrink-0"
                                >
                                  {task.assignee}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}