import { getCurrentUser } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      const { title, description, projectId, assignedToId, priority } = await req.json();
  
      if (!title || !projectId) {
        return NextResponse.json(
          { error: 'Title and project are required' },
          { status: 400 }
        );
      }
  
      // TENANT ISOLATION: Verify project belongs to user's tenant
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          tenantId: user.tenantId,
        },
      });
  
      if (!project) {
        return NextResponse.json(
          { error: 'Project not found' },
          { status: 404 }
        );
      }
  
      // If assigning to someone, verify they're in the same tenant
      if (assignedToId) {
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
  
      const task = await prisma.task.create({
        data: {
          title,
          description,
          projectId,
          assignedToId,
          priority: priority || 'medium',
          createdById: user.id,
          tenantId: user.tenantId, // Explicit tenant isolation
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
      console.error('Create task error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }