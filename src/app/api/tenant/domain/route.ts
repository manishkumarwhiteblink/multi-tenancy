import { getCurrentUser } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest) {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        return NextResponse.json(
          { error: 'Not authenticated' },
          { status: 401 }
        );
      }
  
      if (user.role !== 'owner' && user.role !== 'admin') {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }
  
      const { customDomain } = await req.json();
  
      // Validate domain format (basic validation)
      if (customDomain && !/^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}$/i.test(customDomain)) {
        return NextResponse.json(
          { error: 'Invalid domain format' },
          { status: 400 }
        );
      }
  
      // Check if domain is already taken
      if (customDomain) {
        const existing = await prisma.tenant.findUnique({
          where: { customDomain },
        });
  
        if (existing && existing.id !== user.tenantId) {
          return NextResponse.json(
            { error: 'Domain already in use' },
            { status: 400 }
          );
        }
      }
  
      const tenant = await prisma.tenant.update({
        where: { id: user.tenantId },
        data: { customDomain: customDomain || null },
      });
  
      return NextResponse.json({ tenant });
    } catch (error) {
      console.error('Update domain error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }