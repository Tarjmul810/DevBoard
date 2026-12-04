import { Draggable, Droppable } from "@hello-pangea/dnd"
import { Member, Task } from "../lib/lib"
import { TaskCard } from "./TaskCard"
import { Dispatch, SetStateAction, useMemo } from "react"


export const TaskColumnCard = ({ name, type, tasks, members, selectTask, isOpen }: { name: string, type: string, tasks: Task[], members: Member[], selectTask: Dispatch<SetStateAction<string | null>>, isOpen: () => void }) => {

    // fresh arrays every time — a memoized accumulator would accumulate
    // copies across renders (the duplicate-task bug)
    const grouped = useMemo(() => {
        const groups: Record<string, Task[]> = {
            TODO: [],
            IN_PROGRESS: [],
            IN_REVIEW: [],
            DONE: [],
        }
        for (const task of tasks) {
            groups[task.status]?.push(task)
        }
        return groups
    }, [tasks])

    const member = (id: number): string => {
        const member = members.find((member) => member.id === Number(id)) as unknown as Member
        return member?.user.name?.charAt(0).toUpperCase()
    }

    const taskCount = useMemo(() => {
        switch (type) {
            case "TODO":
                return grouped.TODO.length
            case "IN_PROGRESS":
                return grouped.IN_PROGRESS.length
            case "IN_REVIEW":
                return grouped.IN_REVIEW.length
            case "DONE":
                return grouped.DONE.length
            default:
                return grouped.TODO.length
        }
    }, [type, grouped])

    const group = useMemo(() => {
        switch (type) {
            case "TODO":
                return grouped.TODO
            case "IN_PROGRESS":
                return grouped.IN_PROGRESS
            case "IN_REVIEW":
                return grouped.IN_REVIEW
            case "DONE":
                return grouped.DONE
            default:
                return grouped.TODO
        }
    }, [type, grouped])

    return (
        <>
            <div className="flex justify-between mx-4">
                <h2 className="text-[#888888] text-sm font-medium mb-2">{name}</h2>
                <span className="text-[#888888] text-sm font-medium mb-2">{taskCount}</span>
            </div>

            <Droppable droppableId={type}>
                {(provided) => (
                    <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}>

                        {group.map((task: Task, index) => (
                            <Draggable draggableId={String(task.id)} index={index} key={String(task.id)}>
                                {(provided) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className="p-1"
                                    >

                                        <TaskCard task={task} index={String(task.id)} assignee={() => member(task.assigned_to)} selectTask={selectTask} IsOpen={isOpen}/>
                                    </div>
                                )}
                            </Draggable>

                        ))}
                        {provided.placeholder}
                    </div>
                )}

            </Droppable >
        </>
    )
}
