import { getCurrentUser } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ taskId: string }> }
  ) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      const { taskId } =await params;
      const { title, description, status, priority, assignedToId } = await req.json();
  
      // TENANT ISOLATION: Verify task belongs to user's tenant
      const existingTask = await prisma.task.findFirst({
        where: {
          id: taskId,
          tenantId: user.tenantId,
        },
      });
  
      if (!existingTask) {
        return NextResponse.json(
          { error: 'Task not found' },
          { status: 404 }
        );
      }
  
      // ROLE-BASED ACCESS:
      // - Assignee can update status only
      // - Creator, admins, owners can update everything
      const isAssignee = existingTask.assignedToId === user.id;
      const isCreator = existingTask.createdById === user.id;
      const isAdminOrOwner = user.role === 'admin' || user.role === 'owner';
  
      if (!isAssignee && !isCreator && !isAdminOrOwner) {
        return NextResponse.json(
          { error: 'You do not have permission to update this task' },
          { status: 403 }
        );
      }
  
      // Assignees can only update status
      if (isAssignee && !isCreator && !isAdminOrOwner) {
        if (title || description || priority || assignedToId !== undefined) {
          return NextResponse.json(
            { error: 'Assignees can only update task status' },
            { status: 403 }
          );
        }
      }
  
      // If changing assignee, verify they're in the same tenant
      if (assignedToId !== undefined && assignedToId !== null) {
        const assignee = await prisma.user.findFirst({
          where: {
            id: assignedToId,
            tenantId: user.tenantId,
          },
        });
  
        if (!assignee) {
          return NextResponse.json(
            { error: 'Assigned user not found in your organization' },
            { status: 404 }
          );
        }
      }
  
      const task = await prisma.task.update({
        where: { id: taskId },
        data: {
          ...(title && { title }),
          ...(description !== undefined && { description }),
          ...(status && { status }),
          ...(priority && { priority }),
          ...(assignedToId !== undefined && { assignedToId }),
        },
        include: {
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });
  
      return NextResponse.json({ task });
    } catch (error) {
      console.error('Update task error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
  
  export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ taskId: string }> }
  ) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      const { taskId } = await params;
  
      // TENANT ISOLATION: Verify task belongs to user's tenant
      const task = await prisma.task.findFirst({
        where: {
          id: taskId,
          tenantId: user.tenantId,
        },
      });
  
      if (!task) {
        return NextResponse.json(
          { error: 'Task not found' },
          { status: 404 }
        );
      }
  
      // ROLE-BASED ACCESS: Only creator, admins, and owners can delete
      if (
        task.createdById !== user.id &&
        user.role !== 'admin' &&
        user.role !== 'owner'
      ) {
        return NextResponse.json(
          { error: 'You do not have permission to delete this task' },
          { status: 403 }
        );
      }
  
      await prisma.task.delete({
        where: { id: taskId },
      });
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Delete task error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }