import { getCurrentUser } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ projectId: string }> }
  ) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      const { projectId } = await params;
  
      // TENANT ISOLATION: Verify project belongs to user's tenant
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          tenantId: user.tenantId, // Critical: Tenant isolation
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          tasks: {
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
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });
  
      if (!project) {
        return NextResponse.json(
          { error: 'Project not found' },
          { status: 404 }
        );
      }
  
      return NextResponse.json({ project });
    } catch (error) {
      console.error('Get project error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
  
  export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ projectId: string }> }
  ) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      const { projectId } = await params;
      const { name, description, status, priority } = await req.json();
  
      // TENANT ISOLATION: Verify project belongs to user's tenant
      const existingProject = await prisma.project.findFirst({
        where: {
          id: projectId,
          tenantId: user.tenantId,
        },
      });
  
      if (!existingProject) {
        return NextResponse.json(
          { error: 'Project not found' },
          { status: 404 }
        );
      }
  
      // ROLE-BASED ACCESS: Only creator, admins, and owners can update
      if (
        existingProject.createdById !== user.id &&
        user.role !== 'admin' &&
        user.role !== 'owner'
      ) {
        return NextResponse.json(
          { error: 'You do not have permission to update this project' },
          { status: 403 }
        );
      }
  
      const project = await prisma.project.update({
        where: { id: projectId },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(status && { status }),
          ...(priority && { priority }),
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });
  
      return NextResponse.json({ project });
    } catch (error) {
      console.error('Update project error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
  
  export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ projectId: string }> }
  ) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      const { projectId } = await params;
  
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
  
      // ROLE-BASED ACCESS: Only creator, admins, and owners can delete
      if (
        project.createdById !== user.id &&
        user.role !== 'admin' &&
        user.role !== 'owner'
      ) {
        return NextResponse.json(
          { error: 'You do not have permission to delete this project' },
          { status: 403 }
        );
      }
  
      // Delete project (tasks will cascade delete)
      await prisma.project.delete({
        where: { id: projectId },
      });
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Delete project error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }