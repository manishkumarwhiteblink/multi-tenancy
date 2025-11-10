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
  
      const { name, description, priority } = await req.json();
  
      if (!name) {
        return NextResponse.json(
          { error: 'Project name is required' },
          { status: 400 }
        );
      }
  
      // Create project with tenant isolation
      const project = await prisma.project.create({
        data: {
          name,
          description,
          priority: priority || 'medium',
          tenantId: user.tenantId,
          createdById: user.id,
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
      console.error('Create project error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
  
  export async function GET(req: NextRequest) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      // TENANT ISOLATION: Only fetch projects for current tenant
      const projects = await prisma.project.findMany({
        where: {
          tenantId: user.tenantId,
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
          _count: {
            select: { tasks: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
  
      return NextResponse.json({ projects });
    } catch (error) {
      console.error('Get projects error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }