"use client"

import { useEffect, useState } from "react"
import axios from "axios"

interface Activity {
  id: string
  type: string
  projectId: number
  actor: string
  summary: string
  createdAtMs: string
}

const TYPE_ICON: Record<string, string> = {
  "task.updated": "↔",
  "task.created": "+",
  "task.deleted": "×",
  "comment.created": "💬",
  "comment.deleted": "💬",
}

function timeAgo(ms: string): string {
  const diff = Date.now() - Number(ms)
  if (diff < 60_000) return "just now"
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  return `${Math.floor(diff / 86_400_000)}d ago`
}

export default function RecentActivity({ projectId }: { projectId: string }) {
  const [activities, setActivities] = useState<Activity[]>([])

  useEffect(() => {
    let cancelled = false

    const fetchActivity = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/activity/${projectId}?limit=20`,
          { headers: { Authorization: `Bearer ${token}` } },
        )
        if (!cancelled) setActivities(res.data.activities ?? [])
      } catch {
        // service down or no auth — panel stays empty, page still works
      }
    }

    fetchActivity()

    console.log("activities", activities)
    // poll every 15s — the Go service is the source of truth
    const interval = setInterval(fetchActivity, 15_000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [projectId])

  return (
    <div className="w-64 border-l border-[#ffffff10] p-4 flex flex-col">
      <h3 className="text-white text-sm font-medium mb-3">Recent Activity</h3>

      {activities.length === 0 ? (
        <p className="text-[#666] text-xs">No activity yet</p>
      ) : (
        <ul className="flex flex-col gap-2 overflow-y-auto max-h-[70vh]">
          {activities.map((a) => (
            <li
              key={a.id}
              className="flex items-start gap-2 text-xs bg-[#1a1a1a] rounded-lg p-2"
            >
              <span className="text-[#a78bfa] shrink-0 mt-0.5">
                {TYPE_ICON[a.type] ?? "•"}
              </span>
              <div className="min-w-0">
                <p className="text-[#e0e0e0] truncate">
                  <span className="text-[#a78bfa]">{a.actor}</span> {a.summary}
                </p>
                <p className="text-[#555] text-[10px]">{timeAgo(a.createdAtMs)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}