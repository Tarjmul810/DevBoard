-- Add indexes for hot query paths
-- Task board reads: WHERE projectId = X [AND status = Y] ORDER BY "order"
-- Comment reads: WHERE taskId = X ORDER BY created_at
-- Access checks: Member WHERE (workspaceId, userId) — also enforces no duplicate membership
-- Workspace/Project lookups by owner

-- CreateIndex
CREATE INDEX "Workspace_userId_idx" ON "Workspace"("userId");

-- CreateIndex
CREATE INDEX "Member_workspaceId_idx" ON "Member"("workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "Member_userId_workspaceId_key" ON "Member"("userId", "workspaceId");

-- CreateIndex
CREATE INDEX "Project_workspaceId_idx" ON "Project"("workspaceId");

-- CreateIndex
CREATE INDEX "Task_projectId_status_order_idx" ON "Task"("projectId", "status", "order");

-- CreateIndex
CREATE INDEX "Task_projectId_order_idx" ON "Task"("projectId", "order");

-- CreateIndex
CREATE INDEX "Comment_taskId_created_at_idx" ON "Comment"("taskId", "created_at");
