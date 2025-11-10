import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { generateToken, setAuthCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, subdomain, email, password, firstName, lastName } = await req.json();

    // Validate input
    if (!name || !subdomain || !email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate subdomain format (lowercase alphanumeric and hyphens only)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(subdomain)) {
      return NextResponse.json(
        { error: 'Subdomain must be lowercase alphanumeric with hyphens only' },
        { status: 400 }
      );
    }

    // Check if subdomain is available
    const existingTenant = await prisma.tenant.findUnique({
      where: { subdomain },
    });

    if (existingTenant) {
      return NextResponse.json(
        { error: 'Subdomain already taken' },
        { status: 400 }
      );
    }

    // Check if email is already used in any tenant
    const existingUser = await prisma.user.findFirst({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already in use' },
        { status: 400 }
      );
    }

    // Create tenant with settings and owner user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          name,
          subdomain,
          isActive: true,
        },
      });

      // Create tenant settings
      await tx.tenantSettings.create({
        data: {
          tenantId: tenant.id,
          primaryColor: '#3b82f6',
          allowSignup: true,
        },
      });

      // Create owner user
      const passwordHash = await hashPassword(password);
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          role: 'owner',
          tenantId: tenant.id,
        },
      });

      return { tenant, user };
    });

    // Generate token for the new owner
    const token = generateToken({
      userId: result.user.id,
      tenantId: result.tenant.id,
      email: result.user.email,
      role: result.user.role,
    });

    await setAuthCookie(token);

    return NextResponse.json({
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        subdomain: result.tenant.subdomain,
      },
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        role: result.user.role,
      },
    });
  } catch (error) {
    console.error('Create tenant error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}